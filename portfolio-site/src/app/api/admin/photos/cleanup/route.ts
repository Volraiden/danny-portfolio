import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import fs from 'fs/promises';
import path from 'path';

export async function POST() {
  try {
    // Get all photos with their assets
    const photos = await prisma.photo.findMany({
      include: {
        assets: true
      }
    });
    
    console.log('Total photos in database:', photos.length);
    
    // Check each photo's files
    const photosToDelete = [];
    
    for (const photo of photos) {
      let hasValidFiles = false;
      
      for (const asset of photo.assets) {
        const filePath = path.join(process.cwd(), 'public', asset.path);
        try {
          await fs.access(filePath);
          hasValidFiles = true;
          break;
        } catch {
          // File doesn't exist
        }
      }
      
      if (!hasValidFiles) {
        photosToDelete.push(photo.id);
        console.log('Photo missing files:', photo.title, '(ID:', photo.id, ')');
      }
    }
    
    console.log('Photos to delete:', photosToDelete.length);
    
    if (photosToDelete.length > 0) {
      console.log('Deleting orphaned photo records...');
      const result = await prisma.photo.deleteMany({
        where: {
          id: {
            in: photosToDelete
          }
        }
      });
      console.log('Deleted', result.count, 'orphaned photo records');
    }
    
    // Check remaining photos
    const remainingPhotos = await prisma.photo.count();
    console.log('Remaining photos with valid files:', remainingPhotos);
    
    return NextResponse.json({
      success: true,
      totalPhotos: photos.length,
      deletedOrphaned: photosToDelete.length,
      remainingPhotos
    });
    
  } catch (error) {
    console.error('Error cleaning up photos:', error);
    return NextResponse.json({ error: 'Cleanup failed' }, { status: 500 });
  }
}
