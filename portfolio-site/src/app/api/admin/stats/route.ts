import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { isAuthenticated } from '@/lib/auth';
import fs from 'fs';
import path from 'path';

export async function GET() {
  if (!await isAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // First, sync photos - remove any that don't have files on disk
  const allPhotos = await prisma.photo.findMany({
    include: { assets: true }
  });

  const orphanedPhotoIds: number[] = [];
  
  for (const photo of allPhotos) {
    // Check if any asset file exists
    const hasValidFile = photo.assets.some(asset => {
      const filePath = path.join(process.cwd(), 'public', asset.path);
      return fs.existsSync(filePath);
    });

    if (!hasValidFile) {
      orphanedPhotoIds.push(photo.id);
    }
  }

  // Delete orphaned photos and their assets
  if (orphanedPhotoIds.length > 0) {
    // Delete photo categories first (foreign key constraint)
    await prisma.photoCategory.deleteMany({
      where: { photoId: { in: orphanedPhotoIds } }
    });
    
    // Delete assets
    await prisma.photoAsset.deleteMany({
      where: { photoId: { in: orphanedPhotoIds } }
    });
    
    // Delete photos
    await prisma.photo.deleteMany({
      where: { id: { in: orphanedPhotoIds } }
    });
  }

  // Now get accurate counts
  const [photoCount, categoryCount, userCount, messageCount] = await Promise.all([
    prisma.photo.count(),
    prisma.category.count(),
    prisma.user.count(),
    prisma.contactSubmission.count(),
  ]);

  // Get unread message count
  const unreadMessages = await prisma.contactSubmission.count({
    where: { readAt: null }
  });

  return NextResponse.json({
    photos: photoCount,
    categories: categoryCount,
    users: userCount,
    messages: messageCount,
    unreadMessages,
    syncedOrphans: orphanedPhotoIds.length,
  });
}
