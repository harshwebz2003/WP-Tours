import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../../config/database';
import { createError } from '../../middleware/errorHandler';
import { sanitizeUser, paginate } from '../../utils/helpers';
import { z } from 'zod';

const updateProfileSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  phone: z.string().optional(),
  nationality: z.string().optional(),
  language: z.string().optional(),
  avatar: z.string().url().optional(),
  currentPassword: z.string().optional(),
  newPassword: z
    .string()
    .min(8)
    .regex(/[A-Z]/)
    .regex(/[a-z]/)
    .regex(/[0-9]/)
    .optional(),
});

// ─── GET /api/users/me ────────────────────────────────────────────
export async function getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        phone: true,
        nationality: true,
        language: true,
        isVerified: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw createError('User not found', 404);
    }

    res.json({ success: true, data: { user } });
  } catch (error) {
    next(error);
  }
}

// ─── PUT /api/users/me ────────────────────────────────────────────
export async function updateMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = updateProfileSchema.parse(req.body);
    const userId = req.user!.id;

    const updateData: Record<string, unknown> = {};

    if (data.name) updateData.name = data.name;
    if (data.phone !== undefined) updateData.phone = data.phone;
    if (data.nationality !== undefined) updateData.nationality = data.nationality;
    if (data.language) updateData.language = data.language;
    if (data.avatar) updateData.avatar = data.avatar;

    // Handle password change
    if (data.newPassword) {
      if (!data.currentPassword) {
        throw createError('Current password required to change password', 400);
      }

      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user?.password) {
        throw createError('Cannot change password for Google OAuth accounts', 400);
      }

      const isMatch = await bcrypt.compare(data.currentPassword, user.password);
      if (!isMatch) {
        throw createError('Current password is incorrect', 401);
      }

      updateData.password = await bcrypt.hash(data.newPassword, 12);
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        phone: true,
        nationality: true,
        language: true,
        isVerified: true,
        isActive: true,
        updatedAt: true,
      },
    });

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { user: updatedUser },
    });
  } catch (error) {
    next(error);
  }
}

// ─── GET /api/users/dashboard ─────────────────────────────────────
export async function getDashboard(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;

    const [
      totalBookings,
      confirmedBookings,
      cancelledBookings,
      pendingBookings,
      wishlistCount,
      totalSpending,
      recentBookings,
      notifications,
    ] = await Promise.all([
      prisma.booking.count({ where: { userId } }),
      prisma.booking.count({ where: { userId, status: 'CONFIRMED' } }),
      prisma.booking.count({ where: { userId, status: 'CANCELLED' } }),
      prisma.booking.count({ where: { userId, status: 'PENDING' } }),
      prisma.wishlistItem.count({ where: { userId } }),
      prisma.booking.aggregate({
        where: { userId, paymentStatus: 'PAID' },
        _sum: { finalPrice: true },
      }),
      prisma.booking.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          package: { select: { name: true, images: true } },
          hotel: { select: { name: true, images: true } },
          transport: { select: { name: true } },
        },
      }),
      prisma.notification.count({ where: { userId, isRead: false } }),
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          totalBookings,
          confirmedBookings,
          cancelledBookings,
          pendingBookings,
          wishlistCount,
          totalSpending: totalSpending._sum.finalPrice || 0,
          unreadNotifications: notifications,
        },
        recentBookings,
      },
    });
  } catch (error) {
    next(error);
  }
}

// ─── GET /api/users/notifications ────────────────────────────────
export async function getNotifications(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.id;
    const page = parseInt((req.query.page as string) || '1', 10);
    const limit = parseInt((req.query.limit as string) || '20', 10);
    const { skip, take } = paginate(page, limit);

    const [notifications, total] = await Promise.all([
      prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      prisma.notification.count({ where: { userId } }),
    ]);

    res.json({
      success: true,
      data: {
        notifications,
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

// ─── PUT /api/users/notifications/:id/read ───────────────────────
export async function markNotificationRead(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    const notification = await prisma.notification.findFirst({
      where: { id, userId },
    });

    if (!notification) {
      throw createError('Notification not found', 404);
    }

    await prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });

    res.json({ success: true, message: 'Notification marked as read' });
  } catch (error) {
    next(error);
  }
}

// ─── PUT /api/users/notifications/read-all ───────────────────────
export async function markAllNotificationsRead(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.id;

    await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });

    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    next(error);
  }
}

// ─── GET /api/users/wishlist ──────────────────────────────────────
export async function getWishlist(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;

    const items = await prisma.wishlistItem.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        destination: {
          select: { id: true, name: true, slug: true, heroImage: true, rating: true, region: true },
        },
        package: {
          select: {
            id: true,
            name: true,
            slug: true,
            images: true,
            price: true,
            discountPrice: true,
            duration: true,
            category: true,
            rating: true,
          },
        },
        hotel: {
          select: {
            id: true,
            name: true,
            slug: true,
            images: true,
            pricePerNight: true,
            stars: true,
            rating: true,
            city: true,
          },
        },
      },
    });

    res.json({ success: true, data: { wishlist: items } });
  } catch (error) {
    next(error);
  }
}

// ─── POST /api/users/wishlist ─────────────────────────────────────
export async function addToWishlist(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.id;
    const { type, destinationId, packageId, hotelId } = req.body as {
      type: 'DESTINATION' | 'PACKAGE' | 'HOTEL';
      destinationId?: string;
      packageId?: string;
      hotelId?: string;
    };

    // Check for existing
    const existingWhere: Record<string, unknown> = { userId };
    if (type === 'DESTINATION') existingWhere.destinationId = destinationId;
    if (type === 'PACKAGE') existingWhere.packageId = packageId;
    if (type === 'HOTEL') existingWhere.hotelId = hotelId;

    const existing = await prisma.wishlistItem.findFirst({ where: existingWhere });
    if (existing) {
      throw createError('Item already in wishlist', 409);
    }

    const item = await prisma.wishlistItem.create({
      data: {
        userId,
        type,
        destinationId: type === 'DESTINATION' ? destinationId : undefined,
        packageId: type === 'PACKAGE' ? packageId : undefined,
        hotelId: type === 'HOTEL' ? hotelId : undefined,
      },
    });

    res.status(201).json({ success: true, message: 'Added to wishlist', data: { item } });
  } catch (error) {
    next(error);
  }
}

// ─── DELETE /api/users/wishlist/:id ──────────────────────────────
export async function removeFromWishlist(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    const item = await prisma.wishlistItem.findFirst({ where: { id, userId } });
    if (!item) {
      throw createError('Wishlist item not found', 404);
    }

    await prisma.wishlistItem.delete({ where: { id } });

    res.json({ success: true, message: 'Removed from wishlist' });
  } catch (error) {
    next(error);
  }
}
