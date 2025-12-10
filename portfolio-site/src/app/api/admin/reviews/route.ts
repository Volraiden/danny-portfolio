import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { processUpload } from '@/lib/media';
import { isAuthenticated } from '@/lib/auth';

async function storeAvatar(file: File, name: string) {
  const buffer = Buffer.from(await file.arrayBuffer());
  const processed = await processUpload(buffer, file.name, 'avatars');
  const asset = await prisma.mediaAsset.create({
    data: {
      key: `review-avatar-${Date.now()}-${processed.fileName}`,
      label: name,
      originalPath: processed.originalPath,
      webpPath: processed.webpPath,
      thumbPath: processed.thumbPath,
      width: processed.width,
      height: processed.height,
      byteSize: processed.size,
    },
  });
  return asset.id;
}

export async function POST(request: NextRequest) {
  if (!await isAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const name = (formData.get('name') as string | null)?.trim();
    const quote = (formData.get('quote') as string | null)?.trim();
    const rating = Number(formData.get('rating'));

    if (!name || !quote || !rating || rating < 1 || rating > 5) {
      return NextResponse.json({ error: 'Name, quote, and a rating between 1 and 5 are required' }, { status: 400 });
    }

    let avatarAssetId: number | undefined;
    const avatarFile = formData.get('avatar') as File | null;
    if (avatarFile && avatarFile.size) {
      avatarAssetId = await storeAvatar(avatarFile, name);
    }

    const review = await prisma.review.create({
      data: {
        name,
        quote,
        rating,
        avatarAssetId,
      },
      include: {
        avatarAsset: true,
      },
    });

    return NextResponse.json(review);
  } catch (error) {
    console.error('Review upload failed:', error);
    return NextResponse.json({ error: 'Failed to save review' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  if (!await isAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const reviews = await prisma.review.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      avatarAsset: true,
    },
  });

  return NextResponse.json(reviews);
}

export async function PUT(request: NextRequest) {
  if (!await isAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const id = Number(formData.get('id'));
    const name = (formData.get('name') as string | null)?.trim();
    const quote = (formData.get('quote') as string | null)?.trim();
    const rating = Number(formData.get('rating'));

    if (!id || !name || !quote || !rating || rating < 1 || rating > 5) {
      return NextResponse.json({ error: 'ID, name, quote, and a rating between 1 and 5 are required' }, { status: 400 });
    }

    // Check if new avatar was uploaded
    let avatarAssetId: number | undefined;
    const avatarFile = formData.get('avatar') as File | null;
    if (avatarFile && avatarFile.size) {
      avatarAssetId = await storeAvatar(avatarFile, name);
    }

    const updateData: { name: string; quote: string; rating: number; avatarAssetId?: number } = {
      name,
      quote,
      rating,
    };

    if (avatarAssetId) {
      updateData.avatarAssetId = avatarAssetId;
    }

    const review = await prisma.review.update({
      where: { id },
      data: updateData,
      include: {
        avatarAsset: true,
      },
    });

    return NextResponse.json(review);
  } catch (error) {
    console.error('Review update failed:', error);
    return NextResponse.json({ error: 'Failed to update review' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!await isAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get('id'));

    if (!id) {
      return NextResponse.json({ error: 'Review ID is required' }, { status: 400 });
    }

    await prisma.review.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Review delete failed:', error);
    return NextResponse.json({ error: 'Failed to delete review' }, { status: 500 });
  }
}
