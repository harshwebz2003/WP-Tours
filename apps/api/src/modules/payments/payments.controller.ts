import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/database';
import { createError } from '../../middleware/errorHandler';
import { createPaymentIntent, constructWebhookEvent, STRIPE_WEBHOOK_SECRET } from '../../config/stripe';
import { sendBookingConfirmationEmail } from '../../config/email';
import { paginate } from '../../utils/helpers';
import { io } from '../../index';
import Stripe from 'stripe';

// ─── POST /api/payments/intent ────────────────────────────────────
export async function createIntent(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { bookingId } = req.body as { bookingId: string };
    const userId = req.user!.id;

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId, userId },
    });

    if (!booking) throw createError('Booking not found', 404);
    if (booking.paymentStatus === 'PAID') {
      throw createError('Booking already paid', 400);
    }

    const paymentIntent = await createPaymentIntent(booking.finalPrice, 'usd', {
      bookingId: booking.id,
      bookingRef: booking.bookingRef,
      userId,
    });

    // Update booking with new payment intent ID
    await prisma.booking.update({
      where: { id: bookingId },
      data: { paymentIntentId: paymentIntent.id },
    });

    res.json({
      success: true,
      data: {
        clientSecret: paymentIntent.client_secret,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
      },
    });
  } catch (error) {
    next(error);
  }
}

// ─── POST /api/payments/webhook ───────────────────────────────────
// Note: raw body is handled in index.ts for this route
export async function stripeWebhook(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const sig = req.headers['stripe-signature'] as string;

    if (!sig || !STRIPE_WEBHOOK_SECRET) {
      res.status(400).json({ error: 'Missing stripe-signature or webhook secret' });
      return;
    }

    let event: Stripe.Event;
    try {
      event = constructWebhookEvent(req.body as Buffer, sig, STRIPE_WEBHOOK_SECRET);
    } catch (err) {
      console.error('[Stripe Webhook] Signature verification failed:', err);
      res.status(400).json({ error: 'Webhook signature verification failed' });
      return;
    }

    console.log(`[Stripe Webhook] Event: ${event.type}`);

    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        await handlePaymentSuccess(paymentIntent);
        break;
      }
      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        await handlePaymentFailed(paymentIntent);
        break;
      }
      case 'charge.refunded': {
        const charge = event.data.object as Stripe.Charge;
        await handleRefund(charge);
        break;
      }
      default:
        console.log(`[Stripe Webhook] Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    next(error);
  }
}

async function handlePaymentSuccess(paymentIntent: Stripe.PaymentIntent): Promise<void> {
  const booking = await prisma.booking.findFirst({
    where: { paymentIntentId: paymentIntent.id },
    include: {
      user: { select: { name: true, email: true } },
      package: { select: { name: true } },
      hotel: { select: { name: true } },
      transport: { select: { name: true } },
    },
  });

  if (!booking) {
    console.warn(`[Stripe Webhook] No booking found for PaymentIntent ${paymentIntent.id}`);
    return;
  }

  // Create payment record
  await prisma.payment.create({
    data: {
      amount: paymentIntent.amount / 100,
      currency: paymentIntent.currency.toUpperCase(),
      method: 'STRIPE',
      stripeId: paymentIntent.id,
      status: 'PAID',
      bookingId: booking.id,
      userId: booking.userId,
      metadata: { paymentIntent: paymentIntent.id },
    },
  });

  // Update booking
  await prisma.booking.update({
    where: { id: booking.id },
    data: {
      status: 'CONFIRMED',
      paymentStatus: 'PAID',
      confirmedAt: new Date(),
    },
  });

  const itemName =
    booking.package?.name || booking.hotel?.name || booking.transport?.name || 'booking';

  // Send confirmation email
  await sendBookingConfirmationEmail(booking.user.email, {
    bookingRef: booking.bookingRef,
    customerName: booking.user.name,
    packageOrHotelName: itemName,
    bookingType: booking.type,
    startDate: booking.startDate.toLocaleDateString('en-GB'),
    endDate: booking.endDate.toLocaleDateString('en-GB'),
    guests: booking.guests,
    totalPrice: booking.totalPrice,
    discountAmount: booking.discountAmount,
    finalPrice: booking.finalPrice,
    currency: 'USD',
    invoiceUrl: booking.invoicePdf || undefined,
  });

  // Create notification
  const notification = await prisma.notification.create({
    data: {
      userId: booking.userId,
      title: 'Payment Confirmed!',
      message: `Payment of $${(paymentIntent.amount / 100).toFixed(2)} for ${itemName} was successful!`,
      type: 'PAYMENT_RECEIVED',
      link: `/bookings/${booking.id}`,
    },
  });

  io.to(`user:${booking.userId}`).emit('notification', notification);
  io.to(`user:${booking.userId}`).emit('payment:success', { bookingId: booking.id });
  io.to('admin').emit('booking:paid', { bookingId: booking.id });

  console.log(`[Stripe Webhook] Booking ${booking.bookingRef} confirmed and paid`);
}

async function handlePaymentFailed(paymentIntent: Stripe.PaymentIntent): Promise<void> {
  const booking = await prisma.booking.findFirst({
    where: { paymentIntentId: paymentIntent.id },
  });

  if (!booking) return;

  await prisma.booking.update({
    where: { id: booking.id },
    data: { paymentStatus: 'FAILED' },
  });

  const notification = await prisma.notification.create({
    data: {
      userId: booking.userId,
      title: 'Payment Failed',
      message: 'Your payment could not be processed. Please try again.',
      type: 'GENERAL',
      link: `/bookings/${booking.id}`,
    },
  });

  io.to(`user:${booking.userId}`).emit('notification', notification);
  io.to(`user:${booking.userId}`).emit('payment:failed', { bookingId: booking.id });
}

async function handleRefund(charge: Stripe.Charge): Promise<void> {
  if (!charge.payment_intent) return;

  const paymentIntentId =
    typeof charge.payment_intent === 'string'
      ? charge.payment_intent
      : charge.payment_intent.id;

  const booking = await prisma.booking.findFirst({
    where: { paymentIntentId },
  });

  if (!booking) return;

  await prisma.booking.update({
    where: { id: booking.id },
    data: { status: 'REFUNDED', paymentStatus: 'REFUNDED' },
  });

  const notification = await prisma.notification.create({
    data: {
      userId: booking.userId,
      title: 'Refund Processed',
      message: 'Your refund has been processed. It will appear in 5-10 business days.',
      type: 'PAYMENT_RECEIVED',
      link: `/bookings/${booking.id}`,
    },
  });

  io.to(`user:${booking.userId}`).emit('notification', notification);
}

// ─── GET /api/payments/history ────────────────────────────────────
export async function getPaymentHistory(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.id;
    const page = parseInt((req.query.page as string) || '1', 10);
    const limit = parseInt((req.query.limit as string) || '10', 10);
    const { skip, take } = paginate(page, limit);

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where: { userId },
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          booking: {
            select: {
              bookingRef: true,
              type: true,
              status: true,
              package: { select: { name: true } },
              hotel: { select: { name: true } },
              transport: { select: { name: true } },
            },
          },
        },
      }),
      prisma.payment.count({ where: { userId } }),
    ]);

    res.json({
      success: true,
      data: {
        payments,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
}
