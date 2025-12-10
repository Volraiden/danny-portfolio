import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import ShareButton from './ShareButton';

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getPhoto(slug: string) {
  const photo = await prisma.photo.findUnique({
    where: { slug, published: true },
    include: {
      assets: true,
      categories: {
        include: {
          category: true
        }
      }
    }
  });
  return photo;
}

export default async function PhotoDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const photo = await getPhoto(slug);

  if (!photo) {
    notFound();
  }

  const mainImage = photo.assets.find(a => a.size === 'LARGE' || a.size === 'ORIGINAL');
  const categories = photo.categories.map(c => c.category.name).join(', ');

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Back Link */}
        <Link
          href="/portfolio"
          className="inline-flex items-center gap-2 text-[#6B6B6E] hover:text-[#2D2D2F] transition-colors mb-8"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Portfolio
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Image */}
          <div className="lg:col-span-2">
            <div className="aspect-[4/3] bg-[#C9C9CC] rounded-2xl overflow-hidden shadow-lg relative">
              {mainImage ? (
                <Image
                  src={mainImage.path}
                  alt={photo.title}
                  fill
                  className="object-cover"
                  priority
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#C9C9CC] to-[#9A9A9D] flex items-center justify-center">
                  <svg
                    className="w-24 h-24 text-[#6B6B6E] opacity-50"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
              )}
            </div>
          </div>

          {/* Photo Details */}
          <div className="space-y-6">
            {/* Title & Category */}
            <div>
              {categories && (
                <span className="inline-block px-3 py-1 bg-[#E6E6E8] text-[#6B6B6E] text-sm rounded-lg mb-3">
                  {categories}
                </span>
              )}
              <h1 className="text-3xl font-bold text-[#2D2D2F]">{photo.title}</h1>
            </div>

            {/* Description */}
            {photo.description && (
              <p className="text-[#6B6B6E] leading-relaxed">{photo.description}</p>
            )}

            {/* Location & Date */}
            <div className="flex flex-wrap gap-4 text-sm text-[#6B6B6E]">
              {photo.location && (
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {photo.location}
                </div>
              )}
              {photo.capturedAt && (
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {new Date(photo.capturedAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </div>
              )}
            </div>

            {/* Camera Info */}
            {(photo.cameraModel || photo.lens) && (
              <div className="bg-[#E6E6E8] rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-[#2D2D2F] uppercase tracking-wider mb-4">
                  Camera Settings
                </h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  {photo.cameraModel && (
                    <div>
                      <span className="text-[#6B6B6E]">Camera</span>
                      <p className="text-[#2D2D2F] font-medium">{photo.cameraModel}</p>
                    </div>
                  )}
                  {photo.lens && (
                    <div>
                      <span className="text-[#6B6B6E]">Lens</span>
                      <p className="text-[#2D2D2F] font-medium">{photo.lens}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Share Button */}
            <ShareButton title={photo.title} />
          </div>
        </div>
      </div>
    </div>
  );
}
