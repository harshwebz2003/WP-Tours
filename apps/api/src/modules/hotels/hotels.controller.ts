import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/database';
import { createError } from '../../middleware/errorHandler';
import { generateSlug, paginate } from '../../utils/helpers';

// ─── GET /api/hotels ──────────────────────────────────────────────
export async function getHotels(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const page = parseInt((req.query.page as string) || '1', 10);
    const limit = parseInt((req.query.limit as string) || '12', 10);
    const search = (req.query.search as string) || '';
    const city = req.query.city as string;
    const minPrice = parseFloat((req.query.minPrice as string) || '0');
    const maxPrice = parseFloat((req.query.maxPrice as string) || '999999');
    const stars = req.query.stars ? parseInt(req.query.stars as string, 10) : undefined;
    const featured = req.query.featured === 'true';
    const sortBy = (req.query.sortBy as string) || 'featured';
    const { skip, take } = paginate(page, limit);

    const where: Record<string, unknown> = {
      isActive: true,
      pricePerNight: { gte: minPrice, lte: maxPrice },
    };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { address: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (city) {
      where.city = { contains: city, mode: 'insensitive' };
    }

    if (stars !== undefined) {
      where.stars = stars;
    }

    if (featured) {
      where.isFeatured = true;
    }

    const orderByMap: Record<string, unknown> = {
      featured: [{ isFeatured: 'desc' }, { rating: 'desc' }],
      price_asc: { pricePerNight: 'asc' },
      price_desc: { pricePerNight: 'desc' },
      rating: { rating: 'desc' },
      stars_desc: { stars: 'desc' },
      stars_asc: { stars: 'asc' },
      newest: { createdAt: 'desc' },
    };

    const orderBy = orderByMap[sortBy] || orderByMap['featured'];

    const [hotels, total] = await Promise.all([
      prisma.hotel.findMany({
        where,
        skip,
        take,
        orderBy: orderBy as Parameters<typeof prisma.hotel.findMany>[0]['orderBy'],
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          address: true,
          city: true,
          lat: true,
          lng: true,
          pricePerNight: true,
          stars: true,
          rating: true,
          reviewCount: true,
          amenities: true,
          images: true,
          checkInTime: true,
          checkOutTime: true,
          isFeatured: true,
        },
      }),
      prisma.hotel.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        hotels,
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

// ─── GET /api/hotels/featured ─────────────────────────────────────
export async function getFeaturedHotels(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const limit = parseInt((req.query.limit as string) || '6', 10);

    const hotels = await prisma.hotel.findMany({
      where: { isActive: true, isFeatured: true },
      take: limit,
      orderBy: { rating: 'desc' },
      select: {
        id: true,
        name: true,
        slug: true,
        city: true,
        pricePerNight: true,
        stars: true,
        rating: true,
        reviewCount: true,
        images: true,
        amenities: true,
      },
    });

    res.json({ success: true, data: { hotels } });
  } catch (error) {
    next(error);
  }
}

// ─── GET /api/hotels/:slug ────────────────────────────────────────
export async function getHotelBySlug(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { slug } = req.params;

    const hotel = await prisma.hotel.findUnique({
      where: { slug, isActive: true },
      include: {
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

    if (!hotel) {
      throw createError('Hotel not found', 404);
    }

    res.json({ success: true, data: { hotel } });
  } catch (error) {
    next(error);
  }
}

// ─── POST /api/hotels (admin) ─────────────────────────────────────
export async function createHotel(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = req.body as Record<string, unknown>;
    const slug = await generateSlug(data.name as string, 'hotel');

    const hotel = await prisma.hotel.create({
      data: {
        name: data.name as string,
        slug,
        description: data.description as string,
        address: data.address as string,
        city: data.city as string,
        lat: data.lat as number,
        lng: data.lng as number,
        pricePerNight: data.pricePerNight as number,
        stars: (data.stars as number) || 3,
        amenities: (data.amenities as string[]) || [],
        images: (data.images as string[]) || [],
        rooms: data.rooms as Record<string, unknown> | undefined,
        checkInTime: (data.checkInTime as string) || '14:00',
        checkOutTime: (data.checkOutTime as string) || '11:00',
        isFeatured: (data.isFeatured as boolean) || false,
        seoTitle: data.seoTitle as string | undefined,
        seoDesc: data.seoDesc as string | undefined,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Hotel created successfully',
      data: { hotel },
    });
  } catch (error) {
    next(error);
  }
}

// ─── PUT /api/hotels/:id (admin) ──────────────────────────────────
export async function updateHotel(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    const data = req.body as Record<string, unknown>;

    const existing = await prisma.hotel.findUnique({ where: { id } });
    if (!existing) {
      throw createError('Hotel not found', 404);
    }

    if (data.name && data.name !== existing.name) {
      data.slug = await generateSlug(data.name as string, 'hotel', id);
    }

    const hotel = await prisma.hotel.update({ where: { id }, data });

    res.json({
      success: true,
      message: 'Hotel updated successfully',
      data: { hotel },
    });
  } catch (error) {
    next(error);
  }
}

// ─── DELETE /api/hotels/:id (admin) ──────────────────────────────
export async function deleteHotel(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id } = req.params;
    await prisma.hotel.findUniqueOrThrow({ where: { id } });
    await prisma.hotel.delete({ where: { id } });

    res.json({ success: true, message: 'Hotel deleted successfully' });
  } catch (error) {
    next(error);
  }
}

// ─── Update hotel rating ──────────────────────────────────────────
export async function updateHotelRating(hotelId: string): Promise<void> {
  const result = await prisma.review.aggregate({
    where: { hotelId, isApproved: true },
    _avg: { rating: true },
    _count: { rating: true },
  });

  await prisma.hotel.update({
    where: { id: hotelId },
    data: {
      rating: Math.round((result._avg.rating || 0) * 10) / 10,
      reviewCount: result._count.rating,
    },
  });
}
