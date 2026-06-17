import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/database';
import { createError } from '../../middleware/errorHandler';
import { generateSlug, paginate } from '../../utils/helpers';

// ─── GET /api/destinations (public, paginated, filtered) ─────────
export async function getDestinations(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const page = parseInt((req.query.page as string) || '1', 10);
    const limit = parseInt((req.query.limit as string) || '12', 10);
    const search = (req.query.search as string) || '';
    const region = (req.query.region as string) || '';
    const featured = req.query.featured === 'true';
    const { skip, take } = paginate(page, limit);

    const where: Record<string, unknown> = { isActive: true };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (region) {
      where.region = { equals: region, mode: 'insensitive' };
    }

    if (featured) {
      where.isFeatured = true;
    }

    const [destinations, total] = await Promise.all([
      prisma.destination.findMany({
        where,
        skip,
        take,
        orderBy: [{ isFeatured: 'desc' }, { rating: 'desc' }, { createdAt: 'desc' }],
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          heroImage: true,
          images: true,
          region: true,
          country: true,
          lat: true,
          lng: true,
          rating: true,
          reviewCount: true,
          isFeatured: true,
          bestTime: true,
          ticketPrice: true,
        },
      }),
      prisma.destination.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        destinations,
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

// ─── GET /api/destinations/featured ──────────────────────────────
export async function getFeaturedDestinations(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const limit = parseInt((req.query.limit as string) || '6', 10);

    const destinations = await prisma.destination.findMany({
      where: { isActive: true, isFeatured: true },
      take: limit,
      orderBy: { rating: 'desc' },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        heroImage: true,
        region: true,
        rating: true,
        reviewCount: true,
        ticketPrice: true,
        bestTime: true,
      },
    });

    res.json({ success: true, data: { destinations } });
  } catch (error) {
    next(error);
  }
}

// ─── GET /api/destinations/:slug ─────────────────────────────────
export async function getDestinationBySlug(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { slug } = req.params;

    const destination = await prisma.destination.findUnique({
      where: { slug, isActive: true },
      include: {
        packages: {
          where: { isActive: true },
          select: {
            id: true,
            name: true,
            slug: true,
            price: true,
            discountPrice: true,
            duration: true,
            category: true,
            images: true,
            rating: true,
            reviewCount: true,
          },
          orderBy: { rating: 'desc' },
          take: 6,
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

    if (!destination) {
      throw createError('Destination not found', 404);
    }

    res.json({ success: true, data: { destination } });
  } catch (error) {
    next(error);
  }
}

// ─── POST /api/destinations (admin) ──────────────────────────────
export async function createDestination(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const {
      name,
      description,
      history,
      heroImage,
      droneVideo,
      images,
      region,
      lat,
      lng,
      bestTime,
      weather,
      ticketPrice,
      tips,
      isFeatured,
      seoTitle,
      seoDesc,
    } = req.body as Record<string, unknown>;

    const slug = await generateSlug(name as string, 'destination');

    const destination = await prisma.destination.create({
      data: {
        name: name as string,
        slug,
        description: description as string,
        history: history as string | undefined,
        heroImage: heroImage as string,
        droneVideo: droneVideo as string | undefined,
        images: (images as string[]) || [],
        region: region as string | undefined,
        lat: lat as number,
        lng: lng as number,
        bestTime: bestTime as string | undefined,
        weather: weather as Record<string, unknown> | undefined,
        ticketPrice: (ticketPrice as number) || 0,
        tips: (tips as string[]) || [],
        isFeatured: (isFeatured as boolean) || false,
        seoTitle: seoTitle as string | undefined,
        seoDesc: seoDesc as string | undefined,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Destination created successfully',
      data: { destination },
    });
  } catch (error) {
    next(error);
  }
}

// ─── PUT /api/destinations/:id (admin) ───────────────────────────
export async function updateDestination(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const data = req.body as Record<string, unknown>;

    const existing = await prisma.destination.findUnique({ where: { id } });
    if (!existing) {
      throw createError('Destination not found', 404);
    }

    // Regenerate slug if name changed
    if (data.name && data.name !== existing.name) {
      data.slug = await generateSlug(data.name as string, 'destination', id);
    }

    const destination = await prisma.destination.update({
      where: { id },
      data,
    });

    res.json({
      success: true,
      message: 'Destination updated successfully',
      data: { destination },
    });
  } catch (error) {
    next(error);
  }
}

// ─── DELETE /api/destinations/:id (admin) ────────────────────────
export async function deleteDestination(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;

    await prisma.destination.findUniqueOrThrow({ where: { id } });
    await prisma.destination.delete({ where: { id } });

    res.json({ success: true, message: 'Destination deleted successfully' });
  } catch (error) {
    next(error);
  }
}

// ─── PATCH /api/destinations/:id/toggle (admin) ──────────────────
export async function toggleDestination(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;

    const existing = await prisma.destination.findUnique({ where: { id } });
    if (!existing) {
      throw createError('Destination not found', 404);
    }

    const destination = await prisma.destination.update({
      where: { id },
      data: { isActive: !existing.isActive },
    });

    res.json({
      success: true,
      message: `Destination ${destination.isActive ? 'activated' : 'deactivated'} successfully`,
      data: { destination },
    });
  } catch (error) {
    next(error);
  }
}

// ─── Update destination rating (called after review) ─────────────
export async function updateDestinationRating(destinationId: string): Promise<void> {
  const result = await prisma.review.aggregate({
    where: { destinationId, isApproved: true },
    _avg: { rating: true },
    _count: { rating: true },
  });

  await prisma.destination.update({
    where: { id: destinationId },
    data: {
      rating: Math.round((result._avg.rating || 0) * 10) / 10,
      reviewCount: result._count.rating,
    },
  });
}
