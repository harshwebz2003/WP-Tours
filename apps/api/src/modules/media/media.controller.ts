import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/database';
import { createError } from '../../middleware/errorHandler';
import { deleteFromCloudinary } from '../../config/cloudinary';
import { paginate } from '../../utils/helpers';

interface UploadResult {
  public_id: string;
  secure_url: string;
  width: number;
  height: number;
  bytes: number;
  resource_type: string;
  folder: string;
}

// ─── GET /api/media (admin) ───────────────────────────────────────
export async function getMedia(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const page = parseInt((req.query.page as string) || '1', 10);
    const limit = parseInt((req.query.limit as string) || '20', 10);
    const folder = req.query.folder as string;
    const type = req.query.type as 'IMAGE' | 'VIDEO';
    const { skip, take } = paginate(page, limit);

    const where: Record<string, any> = {};
    if (folder) where.folder = folder;
    if (type) where.type = type;

    const [media, total] = await Promise.all([
      prisma.media.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.media.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        media,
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

// ─── POST /api/media/upload (single) ──────────────────────────────
export async function uploadSingleMedia(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const uploadedFile = (req as any).uploadedFile as UploadResult;

    if (!uploadedFile) {
      throw createError('No file was uploaded', 400);
    }

    const { altText, folder } = req.body as { altText?: string; folder?: string };

    const mediaType = uploadedFile.resource_type === 'video' ? 'VIDEO' : 'IMAGE';

    const media = await prisma.media.create({
      data: {
        url: uploadedFile.secure_url,
        publicId: uploadedFile.public_id,
        type: mediaType,
        folder: folder || 'general',
        altText,
        size: uploadedFile.bytes,
        width: uploadedFile.width,
        height: uploadedFile.height,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Media uploaded successfully',
      data: { media },
    });
  } catch (error) {
    next(error);
  }
}

// ─── POST /api/media/upload/multiple ──────────────────────────────
export async function uploadMultipleMedia(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const uploadedFiles = (req as any).uploadedFiles as UploadResult[];

    if (!uploadedFiles || uploadedFiles.length === 0) {
      throw createError('No files were uploaded', 400);
    }

    const { folder, altText } = req.body as { folder?: string; altText?: string };

    const mediaData = uploadedFiles.map((file) => ({
      url: file.secure_url,
      publicId: file.public_id,
      type: (file.resource_type === 'video' ? 'VIDEO' : 'IMAGE') as 'VIDEO' | 'IMAGE',
      folder: folder || 'general',
      altText,
      size: file.bytes,
      width: file.width,
      height: file.height,
    }));

    // Insert all media into DB
    const media = await Promise.all(
      mediaData.map((data) => prisma.media.create({ data }))
    );

    res.status(201).json({
      success: true,
      message: `${media.length} media files uploaded successfully`,
      data: { media },
    });
  } catch (error) {
    next(error);
  }
}

// ─── DELETE /api/media/:id ────────────────────────────────────────
export async function deleteMedia(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;

    const media = await prisma.media.findUnique({ where: { id } });
    if (!media) {
      throw createError('Media file not found', 404);
    }

    // Delete from Cloudinary
    const resourceType = media.type === 'VIDEO' ? 'video' : 'image';
    await deleteFromCloudinary(media.publicId, resourceType);

    // Delete from database
    await prisma.media.delete({ where: { id } });

    res.json({
      success: true,
      message: 'Media deleted successfully from both Cloudinary and database',
    });
  } catch (error) {
    next(error);
  }
}
