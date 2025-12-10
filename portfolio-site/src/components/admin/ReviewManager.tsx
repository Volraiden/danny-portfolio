'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

interface Review {
  id: number;
  name: string;
  quote: string;
  rating: number;
  createdAt: string;
  avatarAsset?: {
    thumbPath?: string;
    originalPath?: string;
  } | null;
}

const initialFormState = {
  name: '',
  quote: '',
  rating: 5,
  avatar: null as File | null,
};

export default function ReviewManager() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(initialFormState);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [editForm, setEditForm] = useState({ name: '', quote: '', rating: 5, avatar: null as File | null });
  const [editStatus, setEditStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const { data: reviews = [], isLoading } = useQuery<Review[]>({
    queryKey: ['reviews'],
    queryFn: async () => {
      const res = await fetch('/api/admin/reviews');
      if (!res.ok) throw new Error('Failed to fetch reviews');
      return res.json();
    },
  });

  const createReviewMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const res = await fetch('/api/admin/reviews', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error?.error || 'Unable to save review');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      setForm(initialFormState);
      setStatus('success');
      setTimeout(() => setStatus('idle'), 2500);
    },
    onError: () => {
      setStatus('error');
      setTimeout(() => setStatus('idle'), 3000);
    },
  });

  const updateReviewMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const res = await fetch('/api/admin/reviews', {
        method: 'PUT',
        body: formData,
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error?.error || 'Unable to update review');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      setEditingReview(null);
      setEditForm({ name: '', quote: '', rating: 5, avatar: null });
      setEditStatus('success');
      setTimeout(() => setEditStatus('idle'), 2500);
    },
    onError: () => {
      setEditStatus('error');
      setTimeout(() => setEditStatus('idle'), 3000);
    },
  });

  const deleteReviewMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/reviews?id=${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error?.error || 'Unable to delete review');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
      setDeleteConfirm(null);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.quote.trim()) return;

    setStatus('loading');
    const formData = new FormData();
    formData.append('name', form.name);
    formData.append('quote', form.quote);
    formData.append('rating', String(form.rating));
    if (form.avatar) {
      formData.append('avatar', form.avatar);
    }

    createReviewMutation.mutate(formData);
  };

  const handleRatingChange = (value: number) => {
    setForm((prev) => ({ ...prev, rating: value }));
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    setForm((prev) => ({ ...prev, avatar: file }));
  };

  const openEditModal = (review: Review) => {
    setEditingReview(review);
    setEditForm({
      name: review.name,
      quote: review.quote,
      rating: review.rating,
      avatar: null,
    });
    setEditStatus('idle');
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReview || !editForm.name.trim() || !editForm.quote.trim()) return;

    setEditStatus('loading');
    const formData = new FormData();
    formData.append('id', String(editingReview.id));
    formData.append('name', editForm.name);
    formData.append('quote', editForm.quote);
    formData.append('rating', String(editForm.rating));
    if (editForm.avatar) {
      formData.append('avatar', editForm.avatar);
    }

    updateReviewMutation.mutate(formData);
  };

  const handleEditFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    setEditForm((prev) => ({ ...prev, avatar: file }));
  };

  const handleDelete = (id: number) => {
    deleteReviewMutation.mutate(id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold text-[#2D2D2F]">Reviews</h1>
        <p className="text-sm text-[#6B6B6E] max-w-2xl">
          Capture what people love about your work. Add a name, quote, optional avatar, and a 1-5 star rating.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleSubmit} className="glass-panel rounded-2xl border border-white/10 bg-white/80 p-6 shadow-xl space-y-4">
          <div>
            <label className="text-sm font-semibold text-[#2D2D2F]">Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              className="mt-2 w-full rounded-xl border border-[#D4D4D6] px-3 py-2 text-sm focus:border-[#2D2D2F] outline-none"
              placeholder="Reviewer name"
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-[#2D2D2F]">Quote</label>
            <textarea
              value={form.quote}
              onChange={(event) => setForm((prev) => ({ ...prev, quote: event.target.value }))}
              className="mt-2 h-24 w-full rounded-2xl border border-[#D4D4D6] px-3 py-2 text-sm focus:border-[#2D2D2F] outline-none"
              placeholder="What did they like about the site?"
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-[#2D2D2F]">Rating</label>
            <div className="mt-2 flex gap-2">
              {Array.from({ length: 5 }, (_, index) => {
                const value = index + 1;
                return (
                  <button
                    type="button"
                    key={value}
                    onClick={() => handleRatingChange(value)}
                    className={`flex h-10 w-10 items-center justify-center rounded-full border transition ${
                      form.rating >= value
                        ? 'border-[#f9f871] bg-[#fef9c3] text-[#b45309]'
                        : 'border-[#D4D4D6] bg-white text-[#6B6B6E]'
                    }`}
                  >
                    ★
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <label className="text-sm font-semibold text-[#2D2D2F]">Avatar (optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="mt-2 rounded-xl border border-[#D4D4D6] px-3 py-2 text-sm"
            />
            {form.avatar && <p className="mt-1 text-xs text-[#6B6B6E]">Selected: {form.avatar.name}</p>}
          </div>
          <button
            type="submit"
            className="w-full rounded-2xl bg-[#2D2D2F] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#1A1A1B]"
            disabled={status === 'loading'}
          >
            {status === 'loading' ? 'Saving…' : 'Save Review'}
          </button>
          {status === 'success' && <p className="text-sm text-green-600">Review saved!</p>}
          {status === 'error' && <p className="text-sm text-red-600">Unable to save review. Try again.</p>}
        </form>

        <div className="lg:col-span-2 space-y-4">
          {isLoading ? (
            <div className="p-6 text-sm text-[#6B6B6E]">Loading reviews…</div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <article key={review.id} className="glass-panel rounded-2xl border border-white/10 bg-white/80 p-6 shadow-xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 overflow-hidden rounded-full bg-[#D4D4D6]">
                        {review.avatarAsset?.thumbPath ? (
                          <Image src={review.avatarAsset.thumbPath} alt={`${review.name} avatar`} width={48} height={48} className="object-cover" />
                        ) : (
                          <div className="flex h-full items-center justify-center text-sm font-semibold text-white">?
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#2D2D2F]">{review.name}</p>
                        <div className="flex text-[#f9f871]">
                          {Array.from({ length: 5 }, (_, index) => (
                            <span key={index} className={review.rating > index ? 'text-[#f59e0b]' : 'text-[#D4D4D6]'}>
                              ★
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditModal(review)}
                        className="rounded-xl bg-[#E6E6E8] px-3 py-2 text-xs font-medium text-[#2D2D2F] transition hover:bg-[#D4D4D6]"
                      >
                        Edit
                      </button>
                      {deleteConfirm === review.id ? (
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleDelete(review.id)}
                            className="rounded-xl bg-red-500 px-3 py-2 text-xs font-medium text-white transition hover:bg-red-600"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(null)}
                            className="rounded-xl bg-[#E6E6E8] px-3 py-2 text-xs font-medium text-[#2D2D2F] transition hover:bg-[#D4D4D6]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirm(review.id)}
                          className="rounded-xl bg-red-100 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-200"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="mt-4 text-sm text-[#2D2D2F]">{review.quote}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {editingReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#2D2D2F]">Edit Review</h2>
              <button
                onClick={() => setEditingReview(null)}
                className="text-[#6B6B6E] hover:text-[#2D2D2F]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-[#2D2D2F]">Name</label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
                  className="mt-2 w-full rounded-xl border border-[#D4D4D6] px-3 py-2 text-sm focus:border-[#2D2D2F] outline-none"
                  placeholder="Reviewer name"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-[#2D2D2F]">Quote</label>
                <textarea
                  value={editForm.quote}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, quote: e.target.value }))}
                  className="mt-2 h-24 w-full rounded-2xl border border-[#D4D4D6] px-3 py-2 text-sm focus:border-[#2D2D2F] outline-none"
                  placeholder="What did they like about the site?"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-[#2D2D2F]">Rating</label>
                <div className="mt-2 flex gap-2">
                  {Array.from({ length: 5 }, (_, index) => {
                    const value = index + 1;
                    return (
                      <button
                        type="button"
                        key={value}
                        onClick={() => setEditForm((prev) => ({ ...prev, rating: value }))}
                        className={`flex h-10 w-10 items-center justify-center rounded-full border transition ${
                          editForm.rating >= value
                            ? 'border-[#f9f871] bg-[#fef9c3] text-[#b45309]'
                            : 'border-[#D4D4D6] bg-white text-[#6B6B6E]'
                        }`}
                      >
                        ★
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold text-[#2D2D2F]">New Avatar (optional)</label>
                {editingReview.avatarAsset?.thumbPath && (
                  <div className="mt-2 flex items-center gap-2">
                    <Image
                      src={editingReview.avatarAsset.thumbPath}
                      alt="Current avatar"
                      width={40}
                      height={40}
                      className="rounded-full"
                    />
                    <span className="text-xs text-[#6B6B6E]">Current avatar</span>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleEditFileChange}
                  className="mt-2 rounded-xl border border-[#D4D4D6] px-3 py-2 text-sm w-full"
                />
                {editForm.avatar && <p className="mt-1 text-xs text-[#6B6B6E]">New: {editForm.avatar.name}</p>}
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingReview(null)}
                  className="flex-1 rounded-2xl bg-[#E6E6E8] px-4 py-3 text-sm font-semibold text-[#2D2D2F] transition hover:bg-[#D4D4D6]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-2xl bg-[#2D2D2F] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#1A1A1B]"
                  disabled={editStatus === 'loading'}
                >
                  {editStatus === 'loading' ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
              {editStatus === 'success' && <p className="text-sm text-green-600 text-center">Review updated!</p>}
              {editStatus === 'error' && <p className="text-sm text-red-600 text-center">Unable to update review. Try again.</p>}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
