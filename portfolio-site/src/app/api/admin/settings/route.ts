import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { isAuthenticated } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const profile = await prisma.siteProfile.findUnique({
    where: { id: 1 },
    include: {
      logoAsset: true,
      profileAsset: true
    }
  });

  if (!profile) {
    // Should be seeded, but fallback just in case
    return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
  }

  return NextResponse.json(profile);
}

export async function PUT(request: NextRequest) {
  if (!await isAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const data = await request.json();

    const profile = await prisma.siteProfile.upsert({
      where: { id: 1 },
      update: {
        heroTitle: data.heroTitle,
        heroSubtitle: data.heroSubtitle,
        bio: data.bio,
        contactEmail: data.contactEmail,
        contactPhone: data.contactPhone,
        location: data.location,
        socials: data.socials, // JSON
        theme: data.theme, // JSON
        logoAssetId: data.logoAssetId || null,
        profileAssetId: data.profileAssetId || null,
      },
      create: {
        id: 1,
        heroTitle: data.heroTitle || '',
        heroSubtitle: data.heroSubtitle || '',
        bio: data.bio || '',
        contactEmail: data.contactEmail || '',
        socials: data.socials || [],
      }
    });

    return NextResponse.json({ success: true, profile });
  } catch (error) {
    console.error('Settings update error:', error);
    return NextResponse.json({ error: 'Update failed' }, { status: 500 });
  }
}
