import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/database';
import { createError } from '../../middleware/errorHandler';
import { paginate } from '../../utils/helpers';
import { updateDestinationRating } from '../destinations/destinations.controller';
import { updatePackageRating } from '../packages/packages.controller';
import { updateHotelRating } from '../hotels/hotels.controller';

// ─── GET /api/reviews (public, filtered) ─────────────────────────
export async function getReviews(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const page = parseInt((req.query.page as string) || '1', 10);
    const limit = parseInt((req.query.limit as string) || '10', 10);
    const destinationId = req.query.destinationId as string;
    const packageId = req.query.packageId as string;
    const hotelId = req.query.hotelId as string;
    const { skip, take } = paginate(page, limit);

    const where: Record<string, unknown> = { isApproved: true };

    if (destinationId) where.destinationId = destinationId;
    if (packageId) where.packageId = packageId;
    if (hotelId) where.hotelId = hotelId;

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true, avatar: true } },
        },
      }),
      prisma.review.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        reviews,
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

// ─── POST /api/reviews (auth) ─────────────────────────────────────
export async function createReview(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.id;
    const {
      rating,
      title,
      comment,
      images,
      destinationId,
      packageId,
      hotelId,
      bookingId,
    } = req.body as {
      rating: number;
      title?: string;
      comment: string;
      images?: string[];
      destinationId?: string;
      packageId?: string;
      hotelId?: string;
      bookingId?: string;
    };

    if (!destinationId && !packageId && !hotelId) {
      throw createError('Must provide destinationId, packageId, or hotelId', 400);
    }

    if (rating < 1 || rating > 5) {
      throw createError('Rating must be between 1 and 5', 400);
    }

    // Verify user has a confirmed booking for this item
    if (bookingId) {
      const booking = await prisma.booking.findFirst({
        where: {
          id: bookingId,
          userId,
          status: 'CONFIRMED',
          ...(packageId && { packageId }),
          ...(hotelId && { hotelId }),
          ...(destinationId && { package: { destinationId } }),
        },
      });

      if (!booking) {
        throw createError('You can only review items from your confirmed bookings', 403);
      }
    }

    // Check if user already reviewed this item
    const existingWhere: Record<string, unknown> = { userId };
    if (destinationId) existingWhere.destinationId = destinationId;
    if (packageId) existingWhere.packageId = packageId;
    if (hotelId) existingWhere.hotelId = hotelId;

    const existing = await prisma.review.findFirst({ where: existingWhere });
    if (existing) {
      throw createError('You have already reviewed this item', 409);
    }

    const review = await prisma.review.create({
      data: {
        rating,
        title,
        comment,
        images: images || [],
        userId,
        destinationId,
        packageId,
        hotelId,
        bookingId,
        isApproved: false, // Requires admin approval
      },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
      },
    });

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully. It will be visible after approval.',
      data: { review },
    });
  } catch (error) {
    next(error);
  }
}

// ─── PUT /api/reviews/:id/approve (admin) ────────────────────────
export async function approveReview(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;

    const review = await prisma.review.findUnique({ where: { id } });
    if (!review) throw createError('Review not found', 404);

    const approved = await prisma.review.update({
      where: { id },
      data: { isApproved: true },
    });

    // Update entity ratings
    if (review.destinationId) await updateDestinationRating(review.destinationId);
    if (review.packageId) await updatePackageRating(review.packageId);
    if (review.hotelId) await updateHotelRating(review.hotelId);

    res.json({
      success: true,
      message: 'Review approved successfully',
      data: { review: approved },
    });
  } catch (error) {
    next(error);
  }
}

// ─── DELETE /api/reviews/:id ──────────────────────────────────────
export async function deleteReview(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const userId = req.user!.id;
    const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(req.user!.role);

    const review = await prisma.review.findUnique({ where: { id } });
    if (!review) throw createError('Review not found', 404);

    if (!isAdmin && review.userId !== userId) {
      throw createError('Access denied', 403);
    }

    await prisma.review.delete({ where: { id } });

    // Update entity ratings if was approved
    if (review.isApproved) {
      if (review.destinationId) await updateDestinationRating(review.destinationId);
      if (review.packageId) await updatePackageRating(review.packageId);
      if (review.hotelId) await updateHotelRating(review.hotelId);
    }

    res.json({ success: true, message: 'Review deleted successfully' });
  } catch (error) {
    next(error);
  }
}

// ─── GET /api/reviews/pending (admin) ────────────────────────────
export async function getPendingReviews(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const page = parseInt((req.query.page as string) || '1', 10);
    const limit = parseInt((req.query.limit as string) || '20', 10);
    const { skip, take } = paginate(page, limit);

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where: { isApproved: false },
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true, email: true, avatar: true } },
          destination: { select: { name: true } },
          package: { select: { name: true } },
          hotel: { select: { name: true } },
        },
      }),
      prisma.review.count({ where: { isApproved: false } }),
    ]);

    res.json({
      success: true,
      data: {
        reviews,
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
