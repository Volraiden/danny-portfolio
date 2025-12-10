import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '12');
  const skip = (page - 1) * limit;

  const where = {
    published: true,
    ...(category && category !== 'all' ? {
      categories: {
        some: {
          category: {
            slug: category
          }
        }
      }
    } : {})
  };

  const [photos, total] = await Promise.all([
    prisma.photo.findMany({
      where,
      orderBy: { galleryOrder: 'asc' },
      skip,
      take: limit,
      include: {
        assets: true,
        categories: {
          include: {
            category: true
          }
        }
      }
    }),
    prisma.photo.count({ where })
  ]);

  return NextResponse.json({
    data: photos,
    pagination: {
      total,
      page,
      limit,
      hasMore: skip + photos.length < total
    }
  });
}
