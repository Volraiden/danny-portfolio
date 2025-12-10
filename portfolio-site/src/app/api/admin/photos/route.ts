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
    const file = formData.get('file') as File | null;
    const title = formData.get('title') as string || '';
    const description = formData.get('description') as string || '';
    const categoryId = formData.get('categoryId') as string;
    const featured = formData.get('featured') === 'true';
    
    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    // Convert File to Buffer
    const buffer = Buffer.from(await file.arrayBuffer());
    
    console.log('Processing upload:', file.name, 'Size:', buffer.length);

    // Process Image
    let processed;
    try {
      processed = await processUpload(buffer, file.name, 'photos');
      console.log('Image processed:', processed);
    } catch (err) {
      console.error('Image processing failed:', err);
      return NextResponse.json({ error: 'Image processing failed' }, { status: 500 });
    }

    // Generate slug - use filename if no title provided
    let baseTitle = title || file.name.replace(/\.[^/.]+$/, '');
    let slug = baseTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const timestamp = Date.now();
    slug = `${slug}-${timestamp}`; // Ensure uniqueness

    // Create Photo Record
    const photo = await prisma.photo.create({
      data: {
        title,
        slug,
        description,
        published: true, // Published by default so it shows on public site
        featured, // Show on home page if featured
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
              isPrimary: true, // Use this for display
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

    // Log action
    await prisma.auditLog.create({
      data: {
        action: 'CREATE_PHOTO',
        targetType: 'PHOTO',
        targetId: String(photo.id),
        metadata: { title: photo.title }
      }
    });

    return NextResponse.json({ success: true, photo });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  if (!await isAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const photos = await prisma.photo.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      assets: true,
      categories: {
        include: {
          category: true
        }
      }
    }
  });

  return NextResponse.json(photos);
}
