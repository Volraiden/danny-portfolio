import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { processUpload } from '@/lib/media';
import { isAuthenticated } from '@/lib/auth';

export async function POST(request: NextRequest) {
  if (!await isAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const files = formData.getAll('files') as File[];
    const categoryId = formData.get('categoryId') as string;
    const featured = formData.get('featured') === 'true';
    
    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'No files uploaded' }, { status: 400 });
    }

    const results = [];
    const errors = [];

    for (const file of files) {
      try {
        // Convert File to Buffer
        const buffer = Buffer.from(await file.arrayBuffer());
        
        console.log('Processing bulk upload:', file.name, 'Size:', buffer.length);

        // Process Image
        const processed = await processUpload(buffer, file.name, 'photos');

        // Generate slug from filename
        let baseTitle = file.name.replace(/\.[^/.]+$/, '');
        let slug = baseTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        const timestamp = Date.now();
        slug = `${slug}-${timestamp}`;

        // Create Photo Record
        const photo = await prisma.photo.create({
          data: {
            title: '', // Empty title for bulk uploads
            slug,
            description: '',
            published: true,
            featured,
            assets: {
              create: [
                {
                  size: 'ORIGINAL',
                  format: file.type.split('/')[1] || 'unknown',
                  path: processed.originalPath,
                  width: processed.width,
                  height: processed.height,
                  byteSize: processed.size,
                  mimeType: processed.mimeType,
                  isPrimary: false,
                },
                {
                  size: 'LARGE',
                  format: 'webp',
                  path: processed.webpPath,
                  isPrimary: true,
                },
                {
                  size: 'THUMB',
                  format: 'webp',
                  path: processed.thumbPath,
                  isPrimary: false,
                }
              ]
            },
            // Link category if provided
            categories: categoryId ? {
              create: {
                categoryId: parseInt(categoryId),
              }
            } : undefined
          },
          include: {
            assets: true,
            categories: {
              include: {
                category: true
              }
            }
          }
        });

        results.push({ success: true, photo: { id: photo.id, title: file.name, slug: photo.slug } });
      } catch (error) {
        console.error(`Failed to process ${file.name}:`, error);
        errors.push({ file: file.name, error: error instanceof Error ? error.message : 'Unknown error' });
      }
    }

    // Log bulk upload action
    await prisma.auditLog.create({
      data: {
        action: 'BULK_UPLOAD_PHOTOS',
        targetType: 'PHOTO',
        metadata: { 
          totalFiles: files.length,
          successful: results.length,
          failed: errors.length
        }
      }
    });

    return NextResponse.json({ 
      success: true, 
      results,
      errors,
      summary: {
        total: files.length,
        successful: results.length,
        failed: errors.length
      }
    });
  } catch (error) {
    console.error('Bulk upload error:', error);
    return NextResponse.json({ error: 'Bulk upload failed' }, { status: 500 });
  }
}
