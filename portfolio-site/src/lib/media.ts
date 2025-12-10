import path from 'path';
import fs from 'fs/promises';
import sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads');

export interface ProcessedImage {
  fileName: string;
  originalPath: string;
  webpPath: string;
  thumbPath: string;
  width: number;
  height: number;
  size: number;
  mimeType: string;
}

export async function processUpload(
  file: Buffer,
  originalFilename: string,
  subDir: 'photos' | 'avatars' | 'dev-projects' = 'photos'
): Promise<ProcessedImage> {
  const id = uuidv4();
  const ext = path.extname(originalFilename).toLowerCase();
  const baseName = `${id}`;
  
  const targetDir = path.join(UPLOAD_DIR, subDir);
  
  // Ensure directory exists with proper permissions (critical for VPS deployment)
  try {
    await fs.mkdir(targetDir, { recursive: true, mode: 0o755 });
    // Verify directory was created and is writable
    await fs.access(targetDir, fs.constants.W_OK);
    console.log('Upload directory ready:', targetDir);
  } catch (error) {
    console.error('Failed to create or access upload directory:', targetDir, error);
    throw new Error(`Cannot create or access upload directory: ${targetDir}. Please check permissions.`);
  }

  // Paths
  const originalName = `${baseName}${ext}`;
  const webpName = `${baseName}.webp`;
  const thumbName = `${baseName}-thumb.webp`;
  
  const originalPath = path.join(targetDir, originalName);
  const webpPath = path.join(targetDir, webpName);
  const thumbPath = path.join(targetDir, thumbName);

  let metadata: sharp.Metadata;

  try {
    // 1. Save original with verification
    await fs.writeFile(originalPath, file);
    
    // Verify file was written correctly
    const stats = await fs.stat(originalPath);
    if (stats.size === 0) {
      throw new Error('Original file was not saved properly');
    }
    console.log('Original file saved:', originalPath, 'Size:', stats.size);

    // 2. Generate Metadata
    metadata = await sharp(file).metadata();
    console.log('Image metadata:', { width: metadata.width, height: metadata.height, format: metadata.format });
    
    // 3. Convert to WebP (Large/Display version)
    await sharp(file)
      .resize(2000, 2000, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 85 })
      .toFile(webpPath);

    // Verify WebP was created
    const webpStats = await fs.stat(webpPath);
    console.log('WebP created:', webpPath, 'Size:', webpStats.size);

    // 4. Generate Thumbnail (WebP)
    await sharp(file)
      .resize(400, 400, { fit: 'cover' })
      .webp({ quality: 80 })
      .toFile(thumbPath);

    // Verify thumbnail was created
    const thumbStats = await fs.stat(thumbPath);
    console.log('Thumbnail created:', thumbPath, 'Size:', thumbStats.size);

  } catch (error) {
    // Cleanup on failure
    try {
      await Promise.allSettled([
        fs.unlink(originalPath).catch(() => {}),
        fs.unlink(webpPath).catch(() => {}),
        fs.unlink(thumbPath).catch(() => {})
      ]);
    } catch (cleanupError) {
      console.warn('Cleanup failed:', cleanupError);
    }
    console.error('Image processing failed:', error);
    throw new Error(`Image processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }

  // Return public paths (relative to /public)
  const publicBase = `/uploads/${subDir}`;

  return {
    fileName: originalFilename,
    originalPath: `${publicBase}/${originalName}`,
    webpPath: `${publicBase}/${webpName}`,
    thumbPath: `${publicBase}/${thumbName}`,
    width: metadata.width || 0,
    height: metadata.height || 0,
    size: metadata.size || file.length,
    mimeType: `image/${metadata.format || ext.replace('.', '')}`,
  };
}

export async function deleteMedia(publicPath: string) {
  if (!publicPath) return;
  
  // Prevent directory traversal
  const safePath = path.normalize(publicPath).replace(/^(\.\.[\/\\])+/, '');
  const fullPath = path.join(process.cwd(), 'public', safePath);

  try {
    await fs.unlink(fullPath);
  } catch (error) {
    console.warn(`Failed to delete file: ${fullPath}`, error);
  }
}
