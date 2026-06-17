import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/database';
import { createError } from '../../middleware/errorHandler';
import { paginate, calculateNights, formatCurrency } from '../../utils/helpers';
import { generateInvoicePDF } from '../../utils/pdf';
import { createPaymentIntent, createRefund } from '../../config/stripe';
import {
  sendBookingConfirmationEmail,
  sendBookingCancellationEmail,
} from '../../config/email';
import { io } from '../../index';
import { BookingStatus, BookingType } from '@prisma/client';

interface CreateBookingBody {
  type: BookingType;
  packageId?: string;
  hotelId?: string;
  transportId?: string;
  startDate: string;
  endDate: string;
  guests: number;
  couponCode?: string;
  notes?: string;
}

// ─── POST /api/bookings (create) ──────────────────────────────────
export async function createBooking(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.id;
    const {
      type,
      packageId,
      hotelId,
      transportId,
      startDate,
      endDate,
      guests,
      couponCode,
      notes,
    } = req.body as CreateBookingBody;

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end <= start) {
      throw createError('End date must be after start date', 400);
    }

    // ── Calculate base price ──────────────────────────────────────
    let basePrice = 0;
    let itemName = '';

    if (type === 'PACKAGE' && packageId) {
      const pkg = await prisma.tourPackage.findUnique({ where: { id: packageId, isActive: true } });
      if (!pkg) throw createError('Package not found or unavailable', 404);
      if (guests < pkg.minGuests || guests > pkg.maxGuests) {
        throw createError(
          `Guest count must be between ${pkg.minGuests} and ${pkg.maxGuests}`,
          400
        );
      }
      basePrice = (pkg.discountPrice || pkg.price) * guests;
      itemName = pkg.name;
    } else if (type === 'HOTEL' && hotelId) {
      const hotel = await prisma.hotel.findUnique({ where: { id: hotelId, isActive: true } });
      if (!hotel) throw createError('Hotel not found or unavailable', 404);
      const nights = calculateNights(start, end);
      if (nights < 1) throw createError('Minimum 1 night required', 400);
      basePrice = hotel.pricePerNight * nights * guests;
      itemName = hotel.name;
    } else if (type === 'TRANSPORT' && transportId) {
      const transport = await prisma.transport.findUnique({
        where: { id: transportId, isActive: true },
      });
      if (!transport) throw createError('Transport not found or unavailable', 404);
      const days = calculateNights(start, end) || 1;
      basePrice = transport.pricePerDay * days;
      itemName = transport.name;
    } else {
      throw createError('Invalid booking type or missing ID', 400);
    }

    // ── Apply coupon ──────────────────────────────────────────────
    let discountAmount = 0;
    let couponId: string | undefined;

    if (couponCode) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: couponCode.toUpperCase() },
      });

      if (!coupon) throw createError('Invalid coupon code', 400);
      if (!coupon.isActive) throw createError('Coupon is no longer active', 400);
      if (coupon.expiresAt && coupon.expiresAt < new Date()) {
        throw createError('Coupon has expired', 400);
      }
      if (coupon.usedCount >= coupon.maxUses) {
        throw createError('Coupon has reached maximum usage', 400);
      }
      if (basePrice < coupon.minAmount) {
        throw createError(
          `Minimum order amount of ${formatCurrency(coupon.minAmount)} required for this coupon`,
          400
        );
      }

      if (coupon.type === 'PERCENT') {
        discountAmount = (basePrice * coupon.discount) / 100;
      } else {
        discountAmount = Math.min(coupon.discount, basePrice);
      }

      couponId = coupon.id;

      // Increment coupon usage
      await prisma.coupon.update({
        where: { id: coupon.id },
        data: { usedCount: { increment: 1 } },
      });
    }

    const finalPrice = Math.max(0, basePrice - discountAmount);

    // ── Create Stripe PaymentIntent ───────────────────────────────
    const paymentIntent = await createPaymentIntent(finalPrice, 'usd', {
      userId,
      bookingType: type,
      itemName,
    });

    // ── Create Booking in DB ──────────────────────────────────────
    const booking = await prisma.booking.create({
      data: {
        type,
        startDate: start,
        endDate: end,
        guests,
        totalPrice: basePrice,
        discountAmount,
        finalPrice,
        status: 'PENDING',
        paymentStatus: 'PENDING',
        paymentIntentId: paymentIntent.id,
        notes,
        userId,
        packageId: type === 'PACKAGE' ? packageId : undefined,
        hotelId: type === 'HOTEL' ? hotelId : undefined,
        transportId: type === 'TRANSPORT' ? transportId : undefined,
        couponId,
      },
      include: {
        package: { select: { name: true, images: true, duration: true } },
        hotel: { select: { name: true, images: true, city: true } },
        transport: { select: { name: true, type: true } },
        user: { select: { name: true, email: true } },
      },
    });

    // ── Generate PDF Invoice ──────────────────────────────────────
    let invoicePdfUrl: string | undefined;
    try {
      invoicePdfUrl = await generateInvoicePDF({
        bookingRef: booking.bookingRef,
        customerName: booking.user.name,
        customerEmail: booking.user.email,
        itemName,
        bookingType: type,
        startDate: start,
        endDate: end,
        guests,
        totalPrice: basePrice,
        discountAmount,
        finalPrice,
        paymentStatus: 'PENDING',
        currency: 'USD',
      });

      await prisma.booking.update({
        where: { id: booking.id },
        data: { invoicePdf: invoicePdfUrl },
      });
    } catch (pdfError) {
      console.error('[PDF] Invoice generation failed:', pdfError);
    }

    // ── Create Notification ───────────────────────────────────────
    const notification = await prisma.notification.create({
      data: {
        userId,
        title: 'Booking Created',
        message: `Your booking for ${itemName} has been created. Complete payment to confirm.`,
        type: 'BOOKING_CONFIRMED',
        link: `/bookings/${booking.id}`,
      },
    });

    // Emit real-time notification
    io.to(`user:${userId}`).emit('notification', notification);

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: {
        booking,
        clientSecret: paymentIntent.client_secret,
        invoicePdfUrl,
      },
    });
  } catch (error) {
    next(error);
  }
}

// ─── GET /api/bookings (user's bookings) ─────────────────────────
export async function getUserBookings(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.id;
    const page = parseInt((req.query.page as string) || '1', 10);
    const limit = parseInt((req.query.limit as string) || '10', 10);
    const status = req.query.status as BookingStatus | undefined;
    const { skip, take } = paginate(page, limit);

    const where: Record<string, unknown> = { userId };
    if (status) where.status = status;

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          package: { select: { name: true, images: true, category: true } },
          hotel: { select: { name: true, images: true, city: true } },
          transport: { select: { name: true, type: true, image: true } },
          coupon: { select: { code: true, discount: true, type: true } },
        },
      }),
      prisma.booking.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        bookings,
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

// ─── GET /api/bookings/:id ────────────────────────────────────────
export async function getBookingById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const userId = req.user!.id;
    const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(req.user!.role);

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        package: true,
        hotel: true,
        transport: true,
        coupon: { select: { code: true, discount: true, type: true } },
        user: { select: { id: true, name: true, email: true, phone: true } },
        payments: { orderBy: { createdAt: 'desc' } },
        reviews: { where: { userId } },
      },
    });

    if (!booking) {
      throw createError('Booking not found', 404);
    }

    // Only owner or admin can view
    if (!isAdmin && booking.userId !== userId) {
      throw createError('Access denied', 403);
    }

    res.json({ success: true, data: { booking } });
  } catch (error) {
    next(error);
  }
}

// ─── POST /api/bookings/:id/cancel ────────────────────────────────
export async function cancelBooking(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const userId = req.user!.id;
    const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(req.user!.role);
    const cancelReason = (req.body as { reason?: string }).reason;

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        user: { select: { name: true, email: true } },
        package: { select: { name: true } },
        hotel: { select: { name: true } },
        transport: { select: { name: true } },
        payments: { where: { status: 'PAID' } },
      },
    });

    if (!booking) throw createError('Booking not found', 404);
    if (!isAdmin && booking.userId !== userId) throw createError('Access denied', 403);

    if (['CANCELLED', 'REFUNDED', 'COMPLETED'].includes(booking.status)) {
      throw createError(`Cannot cancel a booking with status: ${booking.status}`, 400);
    }

    // Process refund if payment was made
    if (booking.paymentStatus === 'PAID' && booking.paymentIntentId) {
      try {
        await createRefund(booking.paymentIntentId);
        await prisma.booking.update({
          where: { id },
          data: { paymentStatus: 'REFUNDED' },
        });
      } catch (refundErr) {
        console.error('[Stripe] Refund failed:', refundErr);
      }
    }

    const updatedBooking = await prisma.booking.update({
      where: { id },
      data: {
        status: 'CANCELLED',
        cancelReason,
        cancelledAt: new Date(),
      },
    });

    // Send cancellation email
    const itemName =
      booking.package?.name || booking.hotel?.name || booking.transport?.name || 'booking';
    await sendBookingCancellationEmail(
      booking.user.email,
      booking.user.name,
      booking.bookingRef,
      cancelReason
    );

    // Create notification
    const notification = await prisma.notification.create({
      data: {
        userId: booking.userId,
        title: 'Booking Cancelled',
        message: `Your booking for ${itemName} has been cancelled.`,
        type: 'BOOKING_CANCELLED',
        link: `/bookings/${booking.id}`,
      },
    });

    io.to(`user:${booking.userId}`).emit('notification', notification);

    res.json({
      success: true,
      message: 'Booking cancelled successfully',
      data: { booking: updatedBooking },
    });
  } catch (error) {
    next(error);
  }
}

// ─── GET /api/bookings/all (admin) ───────────────────────────────
export async function getAllBookings(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const page = parseInt((req.query.page as string) || '1', 10);
    const limit = parseInt((req.query.limit as string) || '20', 10);
    const status = req.query.status as BookingStatus | undefined;
    const type = req.query.type as BookingType | undefined;
    const search = (req.query.search as string) || '';
    const { skip, take } = paginate(page, limit);

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (type) where.type = type;
    if (search) {
      where.OR = [
        { bookingRef: { contains: search, mode: 'insensitive' } },
        { user: { name: { contains: search, mode: 'insensitive' } } },
        { user: { email: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true, email: true, avatar: true } },
          package: { select: { name: true } },
          hotel: { select: { name: true } },
          transport: { select: { name: true } },
        },
      }),
      prisma.booking.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        bookings,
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

// ─── PUT /api/bookings/:id/status (admin) ────────────────────────
export async function updateBookingStatus(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const { status } = req.body as { status: BookingStatus };

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        user: { select: { name: true, email: true } },
        package: { select: { name: true } },
        hotel: { select: { name: true } },
        transport: { select: { name: true } },
      },
    });

    if (!booking) throw createError('Booking not found', 404);

    const validStatuses: BookingStatus[] = ['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED', 'REFUNDED'];
    if (!validStatuses.includes(status)) {
      throw createError('Invalid status', 400);
    }

    const updateData: Record<string, unknown> = { status };
    if (status === 'CONFIRMED') updateData.confirmedAt = new Date();
    if (status === 'CANCELLED') updateData.cancelledAt = new Date();

    const updatedBooking = await prisma.booking.update({
      where: { id },
      data: updateData,
    });

    // Notify user
    const itemName =
      booking.package?.name || booking.hotel?.name || booking.transport?.name || 'booking';

    const notification = await prisma.notification.create({
      data: {
        userId: booking.userId,
        title: `Booking ${status}`,
        message: `Your booking for ${itemName} has been updated to ${status}.`,
        type: status === 'CONFIRMED' ? 'BOOKING_CONFIRMED' : 'BOOKING_CANCELLED',
        link: `/bookings/${booking.id}`,
      },
    });

    io.to(`user:${booking.userId}`).emit('notification', notification);
    io.to('admin').emit('booking:updated', updatedBooking);

    res.json({
      success: true,
      message: `Booking status updated to ${status}`,
      data: { booking: updatedBooking },
    });
  } catch (error) {
    next(error);
  }
}
