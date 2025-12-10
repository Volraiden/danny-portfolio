import { prisma } from '@/lib/db';
import { cache } from 'react';

// Cached data fetchers for public pages

export const getSiteProfile = cache(async () => {
  const profile = await prisma.siteProfile.findUnique({
    where: { id: 1 },
    include: {
      logoAsset: true,
      profileAsset: true,
    },
  });
  return profile;
});

export const getFeaturedPhotos = cache(async () => {
  const photos = await prisma.photo.findMany({
    where: {
      published: true,
      featured: true,
    },
    orderBy: { galleryOrder: 'asc' },
    take: 6,
    include: {
      assets: true,
    },
  });
  return photos;
});

export const getPortfolioPhotos = cache(async (categorySlug?: string) => {
  const where = {
    published: true,
    ...(categorySlug && categorySlug !== 'all' ? {
      categories: {
        some: {
          category: {
            slug: categorySlug
          }
        }
      }
    } : {})
  };

  const photos = await prisma.photo.findMany({
    where,
    orderBy: { galleryOrder: 'asc' },
    include: {
      assets: true,
      categories: {
        include: {
          category: true
        }
      }
    },
  });
  return photos;
});

export const getCategories = cache(async () => {
  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' },
    where: {
      photos: {
        some: {
          photo: {
            published: true
          }
        }
      }
    }
  });
  return categories;
});
