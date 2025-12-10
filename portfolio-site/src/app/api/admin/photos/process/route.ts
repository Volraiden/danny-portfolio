import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { processUpload } from '@/lib/media';
import fs from 'fs/promises';
import path from 'path';

export async function POST() {
  try {
    // Get photos that only have ORIGINAL assets (missing WebP/thumbnails)
    const photos = await prisma.photo.findMany({
      include: {
        assets: true
      }
    });
    
    const processedPhotos = [];
    
    for (const photo of photos) {
      const originalAsset = photo.assets.find((a: any) => a.size === 'ORIGINAL');
      
      if (!originalAsset) {
        console.log('No original asset for photo:', photo.title);
        continue;
      }
      
      // Check if WebP and thumbnail already exist
      const hasWebP = photo.assets.some(a => a.size === 'LARGE');
      const hasThumb = photo.assets.some(a => a.size === 'THUMB');
      
      if (hasWebP && hasThumb) {
        console.log('Photo already processed:', photo.title);
        continue;
      }
      
      // Read the original file
      const originalPath = path.join(process.cwd(), 'public', originalAsset.path);
      const fileBuffer = await fs.readFile(originalPath);
      
      // Process the image to create WebP and thumbnail
      const processed = await processUpload(fileBuffer, `${photo.id}.jpg`, 'photos');
      
      // Create the missing assets
      const newAssets: Array<{
        size: 'LARGE' | 'THUMB';
        format: string;
        path: string;
        isPrimary: boolean;
      }> = [];
      
      if (!hasWebP) {
        newAssets.push({
          size: 'LARGE' as const,
          format: 'webp',
          path: processed.webpPath,
          isPrimary: true,
        });
      }
      
      if (!hasThumb) {
        newAssets.push({
          size: 'THUMB' as const,
          format: 'webp',
          path: processed.thumbPath,
          isPrimary: false,
        });
      }
      
      // Update the photo with new assets
      if (newAssets.length > 0) {
        await prisma.photo.update({
          where: { id: photo.id },
          data: {
            assets: {
              create: newAssets
            }
          }
        });
        
        processedPhotos.push(photo.id);
        console.log('Processed photo:', photo.title);
      }
    }
    
    return NextResponse.json({
      success: true,
      processedPhotos: processedPhotos.length
    });
    
  } catch (error) {
    console.error('Error processing photos:', error);
    return NextResponse.json({ error: 'Processing failed' }, { status: 500 });
  }
}
