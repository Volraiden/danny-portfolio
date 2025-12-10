import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { processUpload } from '@/lib/media';
import { isAuthenticated, getCurrentUser } from '@/lib/auth';

export async function POST(request: NextRequest) {
  if (!await isAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const user = await getCurrentUser();
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const label = formData.get('label') as string || 'Upload';
    
    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    // Convert File to Buffer
    const buffer = Buffer.from(await file.arrayBuffer());
    
    // Process Image (avatars/logos go to 'avatars' subdir)
    const processed = await processUpload(buffer, file.name, 'avatars');

    // Create MediaAsset Record
    const asset = await prisma.mediaAsset.create({
      data: {
        key: processed.fileName, // or uuid
        label,
        originalPath: processed.originalPath,
        webpPath: processed.webpPath,
        thumbPath: processed.thumbPath,
        width: processed.width,
        height: processed.height,
        byteSize: processed.size,
        createdById: user?.userId
      }
    });

    return NextResponse.json({ success: true, asset });
  } catch (error) {
    console.error('Media upload error:', error);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
