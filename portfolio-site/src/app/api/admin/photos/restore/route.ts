import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import fs from 'fs/promises';
import path from 'path';
import sharp from 'sharp';

export async function POST() {
  try {
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'photos');
    
    // Get all files in uploads directory
    const files = await fs.readdir(uploadsDir);
    const imageFiles = files.filter(file => 
      file.endsWith('.jpg') || file.endsWith('.jpeg') || file.endsWith('.png')
    );
    
    console.log('Found image files:', imageFiles);
    
    const restoredPhotos = [];
    
    for (const filename of imageFiles) {
      const filePath = path.join(uploadsDir, filename);
      const fileBuffer = await fs.readFile(filePath);
      
      // Get image metadata
      const metadata = await sharp(fileBuffer).metadata();
      
      // Generate slug from filename
      const baseName = filename.replace(/\.[^/.]+$/, '');
      const slug = baseName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const timestamp = Date.now();
      const uniqueSlug = `${slug}-${timestamp}`;
      
      // Check if photo already exists
      const existingPhoto = await prisma.photo.findFirst({
        where: {
          assets: {
            some: {
              path: `/uploads/photos/${filename}`
            }
          }
        }
      });
      
      if (existingPhoto) {
        console.log('Photo already exists:', filename);
        continue;
      }
      
      // Create photo record
      const photo = await prisma.photo.create({
        data: {
          title: baseName,
          slug: uniqueSlug,
          description: '',
          published: true,
          featured: false,
          assets: {
            create: [
              {
                size: 'ORIGINAL',
                format: metadata.format || 'unknown',
                path: `/uploads/photos/${filename}`,
                width: metadata.width,
                height: metadata.height,
                byteSize: fileBuffer.length,
                mimeType: `image/${metadata.format || 'unknown'}`,
                isPrimary: false,
              }
            ]
          }
        },
        include: {
          assets: true
        }
      });
      
      restoredPhotos.push(photo);
      console.log('Restored photo:', photo.title);
    }
    
    return NextResponse.json({
      success: true,
      restoredPhotos: restoredPhotos.length,
      photos: restoredPhotos
    });
    
  } catch (error) {
    console.error('Error restoring photos:', error);
    return NextResponse.json({ error: 'Restore failed' }, { status: 500 });
  }
}
