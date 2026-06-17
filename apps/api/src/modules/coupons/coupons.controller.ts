import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/database';
import { createError } from '../../middleware/errorHandler';
import { paginate } from '../../utils/helpers';

// ─── POST /api/coupons/validate (public) ──────────────────────────
export async function validateCoupon(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { code, amount } = req.body as { code: string; amount: number };

    if (!code) throw createError('Coupon code is required', 400);
    if (amount === undefined || amount < 0) throw createError('Booking amount is required', 400);

    const coupon = await prisma.coupon.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!coupon) {
      throw createError('Invalid coupon code', 404);
    }

    if (!coupon.isActive) {
      throw createError('This coupon is no longer active', 400);
    }

    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      throw createError('This coupon has expired', 400);
    }

    if (coupon.usedCount >= coupon.maxUses) {
      throw createError('This coupon has reached its maximum usage limit', 400);
    }

    if (amount < coupon.minAmount) {
      throw createError(`Minimum order amount of $${coupon.minAmount} is required for this coupon`, 400);
    }

    let discountAmount = 0;
    if (coupon.type === 'PERCENT') {
      discountAmount = (amount * coupon.discount) / 100;
    } else {
      discountAmount = coupon.discount;
    }

    // Discount cannot exceed original amount
    discountAmount = Math.min(discountAmount, amount);

    res.json({
      success: true,
      message: 'Coupon validated successfully',
      data: {
        code: coupon.code,
        discount: coupon.discount,
        type: coupon.type,
        discountAmount,
        finalPrice: amount - discountAmount,
      },
    });
  } catch (error) {
    next(error);
  }
}

// ─── GET /api/coupons (admin) ─────────────────────────────────────
export async function getCoupons(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const page = parseInt((req.query.page as string) || '1', 10);
    const limit = parseInt((req.query.limit as string) || '20', 10);
    const { skip, take } = paginate(page, limit);

    const [coupons, total] = await Promise.all([
      prisma.coupon.findMany({
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.coupon.count(),
    ]);

    res.json({
      success: true,
      data: {
        coupons,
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

// ─── POST /api/coupons (admin) ────────────────────────────────────
export async function createCoupon(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const {
      code,
      description,
      discount,
      type,
      minAmount,
      maxUses,
      isActive,
      expiresAt,
    } = req.body as {
      code: string;
      description?: string;
      discount: number;
      type: 'PERCENT' | 'FIXED';
      minAmount?: number;
      maxUses?: number;
      isActive?: boolean;
      expiresAt?: string | null;
    };

    if (!code) throw createError('Coupon code is required', 400);
    if (discount === undefined || discount <= 0) throw createError('Discount must be greater than 0', 400);

    const existing = await prisma.coupon.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (existing) {
      throw createError('Coupon code already exists', 409);
    }

    const coupon = await prisma.coupon.create({
      data: {
        code: code.toUpperCase(),
        description,
        discount,
        type,
        minAmount: minAmount || 0,
        maxUses: maxUses || 100,
        isActive: isActive !== undefined ? isActive : true,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Coupon created successfully',
      data: { coupon },
    });
  } catch (error) {
    next(error);
  }
}

// ─── PUT /api/coupons/:id (admin) ─────────────────────────────────
export async function updateCoupon(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const {
      code,
      description,
      discount,
      type,
      minAmount,
      maxUses,
      isActive,
      expiresAt,
    } = req.body as {
      code?: string;
      description?: string;
      discount?: number;
      type?: 'PERCENT' | 'FIXED';
      minAmount?: number;
      maxUses?: number;
      isActive?: boolean;
      expiresAt?: string | null;
    };

    const existingCoupon = await prisma.coupon.findUnique({ where: { id } });
    if (!existingCoupon) throw createError('Coupon not found', 404);

    if (code && code.toUpperCase() !== existingCoupon.code) {
      const codeCheck = await prisma.coupon.findUnique({
        where: { code: code.toUpperCase() },
      });
      if (codeCheck) throw createError('Coupon code already exists', 409);
    }

    const updated = await prisma.coupon.update({
      where: { id },
      data: {
        ...(code && { code: code.toUpperCase() }),
        description,
        ...(discount !== undefined && { discount }),
        ...(type && { type }),
        ...(minAmount !== undefined && { minAmount }),
        ...(maxUses !== undefined && { maxUses }),
        ...(isActive !== undefined && { isActive }),
        expiresAt: expiresAt === null ? null : expiresAt ? new Date(expiresAt) : existingCoupon.expiresAt,
      },
    });

    res.json({
      success: true,
      message: 'Coupon updated successfully',
      data: { coupon: updated },
    });
  } catch (error) {
    next(error);
  }
}

// ─── DELETE /api/coupons/:id (admin) ──────────────────────────────
export async function deleteCoupon(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;

    const coupon = await prisma.coupon.findUnique({ where: { id } });
    if (!coupon) throw createError('Coupon not found', 404);

    await prisma.coupon.delete({ where: { id } });

    res.json({
      success: true,
      message: 'Coupon deleted successfully',
    });
  } catch (error) {
    next(error);
  }
}
