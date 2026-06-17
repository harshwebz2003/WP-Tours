import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/database';
import { createError } from '../../middleware/errorHandler';
import { generateSlug, paginate } from '../../utils/helpers';
import { TransportType } from '@prisma/client';

// ─── GET /api/transport ───────────────────────────────────────────
export async function getTransports(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const page = parseInt((req.query.page as string) || '1', 10);
    const limit = parseInt((req.query.limit as string) || '12', 10);
    const type = req.query.type as string;
    const search = (req.query.search as string) || '';
    const { skip, take } = paginate(page, limit);

    const where: Record<string, unknown> = { isActive: true };

    if (type && Object.values(TransportType).includes(type as TransportType)) {
      where.type = type as TransportType;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [transports, total] = await Promise.all([
      prisma.transport.findMany({
        where,
        skip,
        take,
        orderBy: { pricePerDay: 'asc' },
      }),
      prisma.transport.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        transports,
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

// ─── GET /api/transport/:id ───────────────────────────────────────
export async function getTransportById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;

    const transport = await prisma.transport.findUnique({
      where: { id, isActive: true },
    });

    if (!transport) {
      throw createError('Transport not found', 404);
    }

    res.json({ success: true, data: { transport } });
  } catch (error) {
    next(error);
  }
}

// ─── POST /api/transport (admin) ──────────────────────────────────
export async function createTransport(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = req.body as Record<string, unknown>;
    const slug = await generateSlug(data.name as string, 'transport');

    const transport = await prisma.transport.create({
      data: {
        type: data.type as TransportType,
        name: data.name as string,
        slug,
        description: data.description as string | undefined,
        pricePerDay: data.pricePerDay as number,
        capacity: data.capacity as number,
        features: (data.features as string[]) || [],
        image: data.image as string | undefined,
        images: (data.images as string[]) || [],
      },
    });

    res.status(201).json({
      success: true,
      message: 'Transport created successfully',
      data: { transport },
    });
  } catch (error) {
    next(error);
  }
}

// ─── PUT /api/transport/:id (admin) ───────────────────────────────
export async function updateTransport(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const data = req.body as Record<string, unknown>;

    const existing = await prisma.transport.findUnique({ where: { id } });
    if (!existing) {
      throw createError('Transport not found', 404);
    }

    if (data.name && data.name !== existing.name) {
      data.slug = await generateSlug(data.name as string, 'transport', id);
    }

    const transport = await prisma.transport.update({ where: { id }, data });

    res.json({
      success: true,
      message: 'Transport updated successfully',
      data: { transport },
    });
  } catch (error) {
    next(error);
  }
}

// ─── DELETE /api/transport/:id (admin) ────────────────────────────
export async function deleteTransport(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    await prisma.transport.findUniqueOrThrow({ where: { id } });
    await prisma.transport.delete({ where: { id } });

    res.json({ success: true, message: 'Transport deleted successfully' });
  } catch (error) {
    next(error);
  }
}
