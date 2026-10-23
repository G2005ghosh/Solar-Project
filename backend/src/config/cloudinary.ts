import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import path from 'path';

cloudinary.config({
  cloud_name: (process.env.CLOUDINARY_CLOUD_NAME || 'dvyutsyt').trim(),
  api_key: (process.env.CLOUDINARY_API_KEY || '654985195712234').trim(),
  api_secret: (process.env.CLOUDINARY_API_SECRET || 'NB8msE35DnFOM5ZtsUEg6C3pmfk').trim(),
  secure: true
});

/**
 * Saves a base64 image dataURI locally as an immediate, guaranteed fallback
 */
function saveLocally(dataUri: string, folder: string, filename: string): { url: string; bytes: number } {
  try {
    const base64Data = dataUri.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');
    const uploadsDir = path.join(process.cwd(), 'uploads', folder);
    fs.mkdirSync(uploadsDir, { recursive: true });

    const filePath = path.join(uploadsDir, `${filename}.jpg`);
    fs.writeFileSync(filePath, buffer);

    const relativeUrl = `/uploads/${folder}/${filename}.jpg`;
    return {
      url: relativeUrl,
      bytes: buffer.length
    };
  } catch (err: any) {
    console.error('Local save error:', err);
    return { url: dataUri, bytes: 0 };
  }
}

/**
 * Uploads a base64 DataURL to Cloudinary, with automatic graceful local storage fallback
 * @param dataUri - base64 string ("data:image/jpeg;base64,...")
 * @param folder - destination folder (e.g. "apnasolar/compliance")
 * @param publicId - custom file identifier
 */
export async function uploadToCloudinary(
  dataUri: string,
  folder: string = 'apnasolar/compliance',
  publicId?: string
): Promise<{ url: string; secure_url: string; public_id: string; bytes: number; storage: 'cloudinary' | 'local' }> {
  const safeId = publicId || `img_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  try {
    // 1. Attempt upload to Cloudinary CDN
    const result = await cloudinary.uploader.upload(dataUri, {
      folder,
      public_id: safeId,
      resource_type: 'image',
      overwrite: true
    });

    console.log(`[Cloudinary Success]: Asset uploaded to ${result.secure_url}`);
    return {
      url: result.url,
      secure_url: result.secure_url,
      public_id: result.public_id,
      bytes: result.bytes,
      storage: 'cloudinary'
    };
  } catch (cloudErr: any) {
    console.warn(`[Cloudinary Fallback]: Could not store on Cloudinary (${cloudErr.message}). Storing in local uploads server...`);

    // 2. Guaranteed local storage fallback
    const local = saveLocally(dataUri, folder, safeId);
    return {
      url: local.url,
      secure_url: local.url,
      public_id: safeId,
      bytes: local.bytes,
      storage: 'local'
    };
  }
}

export default cloudinary;
