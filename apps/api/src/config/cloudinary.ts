import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export { cloudinary };

// ─── Upload Preset Helpers ────────────────────────────────────────

export interface CloudinaryUploadResult {
  public_id: string;
  secure_url: string;
  url: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
  resource_type: string;
  folder: string;
}

export type UploadFolder =
  | 'destinations'
  | 'packages'
  | 'hotels'
  | 'transport'
  | 'blogs'
  | 'users'
  | 'invoices'
  | 'general';

/**
 * Upload a file buffer to Cloudinary
 */
export async function uploadToCloudinary(
  buffer: Buffer,
  folder: UploadFolder = 'general',
  options: Record<string, unknown> = {}
): Promise<CloudinaryUploadResult> {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: `wp-tours/${folder}`,
        resource_type: 'auto',
        transformation: [
          { quality: 'auto:good' },
          { fetch_format: 'auto' },
        ],
        ...options,
      },
      (error, result) => {
        if (error || !result) {
          reject(error || new Error('Cloudinary upload failed'));
          return;
        }
        resolve(result as CloudinaryUploadResult);
      }
    );
    uploadStream.end(buffer);
  });
}

/**
 * Upload a base64-encoded string to Cloudinary
 */
export async function uploadBase64ToCloudinary(
  base64: string,
  folder: UploadFolder = 'general',
  options: Record<string, unknown> = {}
): Promise<CloudinaryUploadResult> {
  const result = await cloudinary.uploader.upload(base64, {
    folder: `wp-tours/${folder}`,
    resource_type: 'auto',
    transformation: [{ quality: 'auto:good' }, { fetch_format: 'auto' }],
    ...options,
  });
  return result as CloudinaryUploadResult;
}

/**
 * Delete a file from Cloudinary by public_id
 */
export async function deleteFromCloudinary(
  publicId: string,
  resourceType: 'image' | 'video' | 'raw' = 'image'
): Promise<void> {
  await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
}

/**
 * Generate an optimized URL for an existing Cloudinary asset
 */
export function getOptimizedUrl(
  publicId: string,
  width?: number,
  height?: number
): string {
  const transformations: Record<string, unknown>[] = [
    { quality: 'auto:good' },
    { fetch_format: 'auto' },
  ];

  if (width) transformations.push({ width, crop: 'scale' });
  if (height) transformations.push({ height, crop: 'scale' });

  return cloudinary.url(publicId, {
    secure: true,
    transformation: transformations,
  });
}

export default cloudinary;
