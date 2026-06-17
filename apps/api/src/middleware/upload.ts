import multer from 'multer';
import { Request, Response, NextFunction } from 'express';
import { uploadToCloudinary, UploadFolder } from '../config/cloudinary';

// ─── Multer Storage (memory buffer) ──────────────────────────────
const storage = multer.memoryStorage();

const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
): void => {
  const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
  const allowedVideoTypes = ['video/mp4', 'video/webm', 'video/quicktime', 'video/avi'];
  const allowed = [...allowedImageTypes, ...allowedVideoTypes];

  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`File type not allowed. Allowed: ${allowed.join(', ')}`));
  }
};

export const uploadMiddleware = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
    files: 10,
  },
});

// ─── Single Image Upload to Cloudinary ───────────────────────────

export function uploadSingle(fieldName: string = 'image', folder: UploadFolder = 'general') {
  return [
    uploadMiddleware.single(fieldName),
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      if (!req.file) {
        return next();
      }

      try {
        const result = await uploadToCloudinary(req.file.buffer, folder, {
          resource_type: req.file.mimetype.startsWith('video/') ? 'video' : 'image',
        });

        (req as Request & { uploadedFile: typeof result }).uploadedFile = result;
        next();
      } catch (error) {
        next(error);
      }
    },
  ];
}

// ─── Multiple Images Upload to Cloudinary ────────────────────────

export function uploadMultiple(fieldName: string = 'images', folder: UploadFolder = 'general', maxCount: number = 10) {
  return [
    uploadMiddleware.array(fieldName, maxCount),
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      const files = req.files as Express.Multer.File[];

      if (!files || files.length === 0) {
        return next();
      }

      try {
        const uploadPromises = files.map((file) =>
          uploadToCloudinary(file.buffer, folder, {
            resource_type: file.mimetype.startsWith('video/') ? 'video' : 'image',
          })
        );

        const results = await Promise.all(uploadPromises);
        (req as Request & { uploadedFiles: typeof results }).uploadedFiles = results;
        next();
      } catch (error) {
        next(error);
      }
    },
  ];
}

// ─── Fields Upload ────────────────────────────────────────────────

export function uploadFields(
  fields: Array<{ name: string; maxCount?: number }>,
  folder: UploadFolder = 'general'
) {
  return [
    uploadMiddleware.fields(fields),
    async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
      const files = req.files as Record<string, Express.Multer.File[]>;

      if (!files) {
        return next();
      }

      try {
        const uploadedFields: Record<string, unknown[]> = {};

        for (const [fieldName, fileArray] of Object.entries(files)) {
          uploadedFields[fieldName] = await Promise.all(
            fileArray.map((file) =>
              uploadToCloudinary(file.buffer, folder, {
                resource_type: file.mimetype.startsWith('video/') ? 'video' : 'image',
              })
            )
          );
        }

        (req as Request & { uploadedFields: typeof uploadedFields }).uploadedFields = uploadedFields;
        next();
      } catch (error) {
        next(error);
      }
    },
  ];
}

export default uploadMiddleware;
