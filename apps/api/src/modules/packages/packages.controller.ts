import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/database';
import { createError } from '../../middleware/errorHandler';
import { generateSlug, paginate } from '../../utils/helpers';
import { PackageCategory } from '@prisma/client';

// ─── GET /api/packages (public) ──────────────────────────────────
export async function getPackages(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const page = parseInt((req.query.page as string) || '1', 10);
    const limit = parseInt((req.query.limit as string) || '12', 10);
    const search = (req.query.search as string) || '';
    const category = req.query.category as string;
    const minPrice = parseFloat((req.query.minPrice as string) || '0');
    const maxPrice = parseFloat((req.query.maxPrice as string) || '999999');
    const minDuration = parseInt((req.query.minDuration as string) || '0', 10);
    const maxDuration = parseInt((req.query.maxDuration as string) || '999', 10);
    const featured = req.query.featured === 'true';
    const sortBy = (req.query.sortBy as string) || 'featured';
    const { skip, take } = paginate(page, limit);

    const where: Record<string, unknown> = {
      isActive: true,
      price: { gte: minPrice, lte: maxPrice },
      duration: { gte: minDuration, lte: maxDuration },
    };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (category && Object.values(PackageCategory).includes(category as PackageCategory)) {
      where.category = category as PackageCategory;
    }

    if (featured) {
      where.isFeatured = true;
    }

    const orderByMap: Record<string, unknown> = {
      featured: [{ isFeatured: 'desc' }, { rating: 'desc' }],
      price_asc: { price: 'asc' },
      price_desc: { price: 'desc' },
      rating: { rating: 'desc' },
      duration_asc: { duration: 'asc' },
      duration_desc: { duration: 'desc' },
      newest: { createdAt: 'desc' },
    };

    const orderBy = orderByMap[sortBy] || orderByMap['featured'];

    const [packages, total] = await Promise.all([
      prisma.tourPackage.findMany({
        where,
        skip,
        take,
        orderBy: orderBy as Parameters<typeof prisma.tourPackage.findMany>[0]['orderBy'],
        select: {
          id: true,
          name: true,
          slug: true,
          category: true,
          price: true,
          discountPrice: true,
          duration: true,
          description: true,
          images: true,
          maxGuests: true,
          minGuests: true,
          rating: true,
          reviewCount: true,
          isFeatured: true,
          guide: true,
          meals: true,
          destination: {
            select: { id: true, name: true, slug: true, region: true },
          },
        },
      }),
      prisma.tourPackage.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        packages,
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

// ─── GET /api/packages/featured ──────────────────────────────────
export async function getFeaturedPackages(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const limit = parseInt((req.query.limit as string) || '6', 10);

    const packages = await prisma.tourPackage.findMany({
      where: { isActive: true, isFeatured: true },
      take: limit,
      orderBy: { rating: 'desc' },
      select: {
        id: true,
        name: true,
        slug: true,
        category: true,
        price: true,
        discountPrice: true,
        duration: true,
        images: true,
        rating: true,
        reviewCount: true,
        guide: true,
        destination: { select: { name: true, region: true } },
      },
    });

    res.json({ success: true, data: { packages } });
  } catch (error) {
    next(error);
  }
}

// ─── GET /api/packages/categories ────────────────────────────────
export async function getCategories(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const categories = await prisma.tourPackage.groupBy({
      by: ['category'],
      where: { isActive: true },
      _count: { category: true },
      orderBy: { _count: { category: 'desc' } },
    });

    const formatted = categories.map((c) => ({
      category: c.category,
      count: c._count.category,
    }));

    res.json({ success: true, data: { categories: formatted } });
  } catch (error) {
    next(error);
  }
}

// ─── GET /api/packages/:slug ──────────────────────────────────────
export async function getPackageBySlug(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { slug } = req.params;

    const pkg = await prisma.tourPackage.findUnique({
      where: { slug, isActive: true },
      include: {
        destination: {
          select: { id: true, name: true, slug: true, heroImage: true, region: true, lat: true, lng: true },
        },
        reviews: {
          where: { isApproved: true },
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: {
            user: { select: { id: true, name: true, avatar: true } },
          },
        },
      },
    });

    if (!pkg) {
      throw createError('Package not found', 404);
    }

    res.json({ success: true, data: { package: pkg } });
  } catch (error) {
    next(error);
  }
}

// ─── POST /api/packages (admin) ──────────────────────────────────
export async function createPackage(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = req.body as Record<string, unknown>;
    const slug = await generateSlug(data.name as string, 'package');

    const pkg = await prisma.tourPackage.create({
      data: {
        name: data.name as string,
        slug,
        category: data.category as PackageCategory,
        price: data.price as number,
        discountPrice: data.discountPrice as number | undefined,
        duration: data.duration as number,
        description: data.description as string,
        itinerary: (data.itinerary as Record<string, unknown>[]) || [],
        hotelName: data.hotelName as string | undefined,
        meals: (data.meals as string[]) || [],
        transport: data.transport as string | undefined,
        guide: (data.guide as boolean) || false,
        images: (data.images as string[]) || [],
        maxGuests: (data.maxGuests as number) || 20,
        minGuests: (data.minGuests as number) || 1,
        isFeatured: (data.isFeatured as boolean) || false,
        seoTitle: data.seoTitle as string | undefined,
        seoDesc: data.seoDesc as string | undefined,
        destinationId: data.destinationId as string | undefined,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Package created successfully',
      data: { package: pkg },
    });
  } catch (error) {
    next(error);
  }
}

// ─── PUT /api/packages/:id (admin) ───────────────────────────────
export async function updatePackage(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const data = req.body as Record<string, unknown>;

    const existing = await prisma.tourPackage.findUnique({ where: { id } });
    if (!existing) {
      throw createError('Package not found', 404);
    }

    if (data.name && data.name !== existing.name) {
      data.slug = await generateSlug(data.name as string, 'package', id);
    }

    const pkg = await prisma.tourPackage.update({
      where: { id },
      data,
    });

    res.json({
      success: true,
      message: 'Package updated successfully',
      data: { package: pkg },
    });
  } catch (error) {
    next(error);
  }
}

// ─── DELETE /api/packages/:id (admin) ────────────────────────────
export async function deletePackage(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    await prisma.tourPackage.findUniqueOrThrow({ where: { id } });
    await prisma.tourPackage.delete({ where: { id } });

    res.json({ success: true, message: 'Package deleted successfully' });
  } catch (error) {
    next(error);
  }
}

// ─── Update package rating ────────────────────────────────────────
export async function updatePackageRating(packageId: string): Promise<void> {
  const result = await prisma.review.aggregate({
    where: { packageId, isApproved: true },
    _avg: { rating: true },
    _count: { rating: true },
  });

  await prisma.tourPackage.update({
    where: { id: packageId },
    data: {
      rating: Math.round((result._avg.rating || 0) * 10) / 10,
      reviewCount: result._count.rating,
    },
  });
}
