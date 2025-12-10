'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  _count: {
    photos: number;
  };
}

export default function CategoryList() {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState<Category | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '' });

  const { data: categories, isLoading } = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await fetch('/api/admin/categories');
      if (!res.ok) throw new Error('Failed to fetch categories');
      return res.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: { name: string; description: string }) => {
      const res = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Create failed');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setIsCreating(false);
      setFormData({ name: '', description: '' });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: { id: number; name: string; description: string }) => {
      const res = await fetch(`/api/admin/categories/${data.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: data.name, description: data.description }),
      });
      if (!res.ok) throw new Error('Update failed');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setIsEditing(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Delete failed');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditing) {
      updateMutation.mutate({ id: isEditing.id, ...formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  if (isLoading) return <div className="p-8 text-center">Loading categories...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-[#2D2D2F]">Categories</h1>
        <button
          onClick={() => {
            setIsCreating(true);
            setFormData({ name: '', description: '' });
          }}
          className="px-4 py-2 bg-[#2D2D2F] text-white rounded-xl font-medium hover:bg-[#1A1A1B] transition-colors"
        >
          New Category
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#E6E6E8] overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#F7F7F8] border-b border-[#E6E6E8]">
            <tr>
              <th className="px-6 py-4 text-sm font-semibold text-[#2D2D2F]">Name</th>
              <th className="px-6 py-4 text-sm font-semibold text-[#2D2D2F]">Slug</th>
              <th className="px-6 py-4 text-sm font-semibold text-[#2D2D2F]">Photos</th>
              <th className="px-6 py-4 text-sm font-semibold text-[#2D2D2F]">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6E6E8]">
            {categories?.map((category) => (
              <tr key={category.id} className="hover:bg-[#F7F7F8]/50">
                <td className="px-6 py-4">
                  <div className="font-medium text-[#2D2D2F]">{category.name}</div>
                  <div className="text-xs text-[#6B6B6E]">{category.description}</div>
                </td>
                <td className="px-6 py-4 text-sm text-[#6B6B6E]">{category.slug}</td>
                <td className="px-6 py-4 text-sm text-[#6B6B6E]">{category._count.photos}</td>
                <td className="px-6 py-4">
                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        setIsEditing(category);
                        setFormData({ name: category.name, description: category.description || '' });
                      }}
                      className="text-[#2D2D2F] hover:text-[#1A1A1B] font-medium text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('Delete this category?')) deleteMutation.mutate(category.id);
                      }}
                      className="text-red-600 hover:text-red-700 font-medium text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {categories?.length === 0 && (
          <div className="p-8 text-center text-[#6B6B6E]">No categories found.</div>
        )}
      </div>

      {/* Modal */}
      {(isCreating || isEditing) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-xl font-bold text-[#2D2D2F] mb-4">
              {isEditing ? 'Edit Category' : 'New Category'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-[#D4D4D6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D2D2F]"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 border border-[#D4D4D6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D2D2F]"
                  rows={3}
                />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreating(false);
                    setIsEditing(null);
                  }}
                  className="px-4 py-2 text-[#6B6B6E] hover:text-[#2D2D2F]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#2D2D2F] text-white rounded-xl hover:bg-[#1A1A1B]"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
