import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { deleteMedia, processUpload } from '@/lib/media';
import { isAuthenticated } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!await isAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const photoId = parseInt(id);

  const photo = await prisma.photo.findUnique({
    where: { id: photoId },
    include: {
      assets: true,
      categories: {
        include: {
          category: true
        }
      }
    }
  });

  if (!photo) {
    return NextResponse.json({ error: 'Photo not found' }, { status: 404 });
  }

  return NextResponse.json(photo);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!await isAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const photoId = parseInt(id);

  try {
    // Check content type to determine how to parse the request
    const contentType = request.headers.get('content-type') || '';
    
    let title: string | undefined;
    let description: string | undefined;
    let file: File | null = null;
    let categories: number[] | undefined;
    let featured: boolean | undefined;

    if (contentType.includes('multipart/form-data')) {
      // Parse as FormData
      const formData = await request.formData();
      title = formData.get('title') as string;
      description = formData.get('description') as string;
      const featuredStr = formData.get('featured') as string;
      if (featuredStr !== null) {
        featured = featuredStr === 'true';
      }
      const fileData = formData.get('file');
      if (fileData && fileData instanceof File && fileData.size > 0) {
        file = fileData;
      }
      const categoriesStr = formData.get('categories') as string;
      if (categoriesStr) {
        categories = JSON.parse(categoriesStr);
      }
    } else {
      // Parse as JSON (backwards compatibility)
      const data = await request.json();
      title = data.title;
      description = data.description;
      categories = data.categories;
      featured = data.featured;
    }

    // Handle file replacement if a new file was uploaded
    if (file) {
      // Get existing photo to delete old assets
      const existingPhoto = await prisma.photo.findUnique({
        where: { id: photoId },
        include: { assets: true }
      });

      if (existingPhoto) {
        // Delete old physical files
        for (const asset of existingPhoto.assets) {
          await deleteMedia(asset.path);
        }

        // Delete old asset records
        await prisma.photoAsset.deleteMany({
          where: { photoId }
        });
      }

      // Process new file
      const buffer = Buffer.from(await file.arrayBuffer());
      const processed = await processUpload(buffer, file.name, 'photos');

      // Create new asset records for the processed image variants
      await prisma.photoAsset.createMany({
        data: [
          {
            photoId,
            size: 'ORIGINAL',
            format: processed.mimeType.split('/')[1]?.toUpperCase() || 'JPEG',
            width: processed.width,
            height: processed.height,
            path: processed.originalPath,
            isPrimary: true,
          },
          {
            photoId,
            size: 'LARGE',
            format: 'WEBP',
            width: processed.width,
            height: processed.height,
            path: processed.webpPath,
            isPrimary: false,
          },
          {
            photoId,
            size: 'THUMB',
            format: 'WEBP',
            width: 400,
            height: 400,
            path: processed.thumbPath,
            isPrimary: false,
          },
        ]
      });
    }

    // Handle category updates
    if (categories !== undefined) {
      // Remove existing links
      await prisma.photoCategory.deleteMany({
        where: { photoId }
      });

      // Create new links
      if (categories.length > 0) {
        await prisma.photoCategory.createMany({
          data: categories.map((catId: number) => ({
            photoId,
            categoryId: catId
          }))
        });
      }
    }

    // Update photo record
    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (featured !== undefined) updateData.featured = featured;

    const updatedPhoto = await prisma.photo.update({
      where: { id: photoId },
      data: updateData,
      include: {
        assets: true,
        categories: {
          include: {
            category: true
          }
        }
      }
    });

    return NextResponse.json({ success: true, photo: updatedPhoto });
  } catch (error) {
    console.error('Update error:', error);
    return NextResponse.json({ error: 'Update failed' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!await isAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const photoId = parseInt(id);

  try {
    const photo = await prisma.photo.findUnique({
      where: { id: photoId },
      include: { assets: true }
    });

    if (!photo) {
      return NextResponse.json({ error: 'Photo not found' }, { status: 404 });
    }

    // Delete physical files
    for (const asset of photo.assets) {
      await deleteMedia(asset.path);
    }

    // Delete database record
    await prisma.photo.delete({
      where: { id: photoId }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete error:', error);
    return NextResponse.json({ error: 'Delete failed' }, { status: 500 });
  }
}
