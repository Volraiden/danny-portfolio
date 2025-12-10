'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useQuery } from '@tanstack/react-query';

interface Category {
  id: number;
  name: string;
  slug: string;
}

interface Photo {
  id: number;
  title: string;
  slug: string;
  assets: {
    size: string;
    path: string;
  }[];
  categories: { category: Category }[];
}

interface PhotosResponse {
  data: Photo[];
  pagination: {
    hasMore: boolean;
  };
}

export default function PortfolioPage() {
  const [activeCategory, setActiveCategory] = useState('all');

  const { data: categories } = useQuery<Category[]>({
    queryKey: ['public-categories'],
    queryFn: async () => {
      const res = await fetch('/api/categories');
      if (!res.ok) return [];
      return res.json();
    }
  });

  const { data: photosData, isLoading } = useQuery<PhotosResponse>({
    queryKey: ['public-photos', activeCategory],
    queryFn: async () => {
      const res = await fetch(`/api/photos?category=${activeCategory}&page=1&limit=5000`);
      if (!res.ok) throw new Error('Failed to fetch photos');
      return res.json();
    }
  });

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-[#2D2D2F] mb-4">
            Portfolio
          </h1>
          <p className="text-lg text-[#6B6B6E] max-w-2xl mx-auto">
            Explore my collection of photography work across various styles and subjects
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          <button
            onClick={() => {
              setActiveCategory('all');
            }}
            className={`px-5 py-2.5 rounded-xl font-medium transition-all ${
              activeCategory === 'all'
                ? 'bg-[#2D2D2F] text-white shadow-md'
                : 'bg-[#E6E6E8] text-[#6B6B6E] hover:bg-[#D4D4D6] hover:text-[#2D2D2F]'
            }`}
          >
            All
          </button>
          {categories?.map((category) => (
            <button
              key={category.id}
              onClick={() => {
                setActiveCategory(category.slug);
              }}
              className={`px-5 py-2.5 rounded-xl font-medium transition-all ${
                activeCategory === category.slug
                  ? 'bg-[#2D2D2F] text-white shadow-md'
                  : 'bg-[#E6E6E8] text-[#6B6B6E] hover:bg-[#D4D4D6] hover:text-[#2D2D2F]'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>

        {/* Photo Grid */}
        {isLoading ? (
          <div className="text-center py-20 text-[#6B6B6E]">Loading...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {photosData?.data.map((photo) => {
              const thumb = photo.assets.find(a => a.size === 'THUMB' || a.size === 'LARGE' || a.size === 'ORIGINAL');
              return (
                <Link
                  key={photo.id}
                  href={`/portfolio/${photo.slug}`}
                  className="group relative aspect-[4/3] bg-[#C9C9CC] rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all hover:scale-[1.02]"
                >
                  {thumb && (
                    <Image
                      src={thumb.path}
                      alt={photo.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  )}
                  
                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-[#2D2D2F]/0 group-hover:bg-[#2D2D2F]/60 transition-all flex items-end">
                    <div className="p-4 w-full translate-y-full group-hover:translate-y-0 transition-transform">
                      <h3 className="text-white font-medium">{photo.title}</h3>
                      <p className="text-white/70 text-sm">
                        {photo.categories.map(c => c.category.name).join(', ')}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && photosData?.data.length === 0 && (
          <div className="text-center py-20">
            <p className="text-[#6B6B6E]">No photos found in this category</p>
          </div>
        )}
      </div>
    </div>
  );
}
