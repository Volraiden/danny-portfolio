'use client';

import Image from 'next/image';
import { useQuery } from '@tanstack/react-query';

interface Review {
  id: number;
  name: string;
  quote: string;
  rating: number;
  createdAt: string;
  avatarAsset?: {
    thumbPath?: string;
  } | null;
}

export default function ReviewsPage() {
  const { data: reviews = [], isLoading } = useQuery<Review[]>({
    queryKey: ['public-reviews'],
    queryFn: async () => {
      const res = await fetch('/api/reviews');
      if (!res.ok) return [];
      return res.json();
    },
  });

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-[var(--color-text)] mb-4">
            Reviews
          </h1>
          <p className="text-lg text-[var(--color-text-secondary)] max-w-2xl mx-auto">
            See what others are saying about my work.
          </p>
        </div>

        {isLoading ? (
          <div className="text-center text-[var(--color-text-secondary)]">Loading reviews...</div>
        ) : reviews.length === 0 ? (
          <div className="text-center text-[var(--color-text-secondary)]">No reviews yet.</div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-12 w-12 overflow-hidden rounded-full bg-[var(--color-muted)]">
                    {review.avatarAsset?.thumbPath ? (
                      <Image
                        src={review.avatarAsset.thumbPath}
                        alt={`${review.name} avatar`}
                        width={48}
                        height={48}
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-sm font-semibold text-[var(--color-text-secondary)]">
                        {review.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-[var(--color-text)]">{review.name}</p>
                    <div className="flex">
                      {Array.from({ length: 5 }, (_, i) => (
                        <span
                          key={i}
                          className={review.rating > i ? 'text-yellow-500' : 'text-[var(--color-muted)]'}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-[var(--color-text-secondary)] leading-relaxed">&ldquo;{review.quote}&rdquo;</p>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
