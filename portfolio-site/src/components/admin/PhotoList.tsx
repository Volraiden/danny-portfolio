'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Image from 'next/image';

interface Category {
  id: number;
  name: string;
  slug: string;
}

interface Photo {
  id: number;
  title: string;
  description: string | null;
  featured: boolean;
  assets: {
    size: string;
    path: string;
    isPrimary: boolean;
  }[];
  categories?: {
    category: Category;
  }[];
}

export default function PhotoList() {
  const queryClient = useQueryClient();
  const [isUploading, setIsUploading] = useState(false);
  const [isBulkUploading, setIsBulkUploading] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState<Photo | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showBulkUploadModal, setShowBulkUploadModal] = useState(false);
  
  // Forms
  const [uploadForm, setUploadForm] = useState({ title: '', file: null as File | null, categoryId: '', featured: true });
  const [bulkUploadForm, setBulkUploadForm] = useState({ files: [] as File[], categoryId: '', featured: false });
  const [editForm, setEditForm] = useState({ title: '', description: '', file: null as File | null, categoryIds: [] as number[], featured: false });

  const { data: photos, isLoading } = useQuery<Photo[]>({
    queryKey: ['photos'],
    queryFn: async () => {
      const res = await fetch('/api/admin/photos');
      if (!res.ok) throw new Error('Failed to fetch photos');
      return res.json();
    },
  });

  const { data: categories } = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await fetch('/api/admin/categories');
      if (!res.ok) throw new Error('Failed to fetch categories');
      return res.json();
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const res = await fetch('/api/admin/photos', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) throw new Error('Upload failed');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['photos'] });
      setIsUploading(false);
      setShowUploadModal(false);
      setUploadForm({ title: '', file: null, categoryId: '', featured: true });
    },
  });

  const bulkUploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const res = await fetch('/api/admin/photos/bulk', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) throw new Error('Bulk upload failed');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['photos'] });
      setIsBulkUploading(false);
      setShowBulkUploadModal(false);
      setBulkUploadForm({ files: [], categoryId: '', featured: false });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: { id: number; formData: FormData }) => {
      const res = await fetch(`/api/admin/photos/${data.id}`, {
        method: 'PUT',
        body: data.formData, // Send as FormData to support file upload
      });
      if (!res.ok) throw new Error('Update failed');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['photos'] });
      setEditingPhoto(null);
      setEditForm({ title: '', description: '', file: null, categoryIds: [], featured: false });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/photos/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Delete failed');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['photos'] });
    },
  });

  const handleBulkUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (bulkUploadForm.files.length === 0) return;

    setIsBulkUploading(true);
    const formData = new FormData();
    bulkUploadForm.files.forEach(file => {
      formData.append('files', file);
    });
    formData.append('featured', String(bulkUploadForm.featured));
    if (bulkUploadForm.categoryId) {
      formData.append('categoryId', bulkUploadForm.categoryId);
    }
    
    bulkUploadMutation.mutate(formData);
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadForm.file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', uploadForm.file);
    formData.append('title', uploadForm.title);
    formData.append('featured', String(uploadForm.featured));
    if (uploadForm.categoryId) {
      formData.append('categoryId', uploadForm.categoryId);
    }
    
    uploadMutation.mutate(formData);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPhoto) return;

    const formData = new FormData();
    formData.append('title', editForm.title);
    formData.append('description', editForm.description);
    formData.append('featured', String(editForm.featured));
    formData.append('categories', JSON.stringify(editForm.categoryIds));
    if (editForm.file) {
      formData.append('file', editForm.file);
    }

    updateMutation.mutate({ id: editingPhoto.id, formData });
  };

  if (isLoading) return <div className="p-8 text-center">Loading photos...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-[#2D2D2F]">Photos</h1>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowBulkUploadModal(true)}
            className="px-4 py-2 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 transition-colors"
          >
            Mass Upload
          </button>
          <button 
            onClick={() => setShowUploadModal(true)}
            className="px-4 py-2 bg-[#2D2D2F] text-white rounded-xl font-medium hover:bg-[#1A1A1B] transition-colors"
          >
            Upload Photo
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {photos?.map((photo) => {
          const thumb = photo.assets.find(a => a.size === 'THUMB' || a.size === 'LARGE' || a.size === 'ORIGINAL');
          return (
            <div key={photo.id} className="group relative aspect-square bg-[#E6E6E8] rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all">
              {thumb && (
                <Image
                  src={thumb.path}
                  alt={photo.title}
                  fill
                  className="object-cover"
                />
              )}
              
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      setEditingPhoto(photo);
                      setEditForm({ 
                        title: photo.title, 
                        description: photo.description || '', 
                        file: null,
                        categoryIds: photo.categories?.map(c => c.category.id) || [],
                        featured: photo.featured
                      });
                    }}
                    className="p-2 bg-white rounded-lg hover:bg-gray-100 text-[#2D2D2F]"
                    title="Edit"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                  </button>
                  <button 
                    onClick={() => {
                      if (confirm('Delete this photo?')) deleteMutation.mutate(photo.id);
                    }}
                    className="p-2 bg-white rounded-lg hover:bg-red-50 text-red-600"
                    title="Delete"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
              
              <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/60 to-transparent">
                <p className="text-white text-xs truncate">{photo.title}</p>
              </div>
            </div>
          );
        })}
      </div>

      {photos?.length === 0 && (
        <div className="text-center py-20 text-[#6B6B6E]">
          No photos yet. Upload your first one!
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-xl font-bold text-[#2D2D2F] mb-4">Upload New Photo</h2>
            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Select Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setUploadForm({ ...uploadForm, file: e.target.files?.[0] || null })}
                  className="w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Title (Optional)</label>
                <input
                  type="text"
                  value={uploadForm.title}
                  onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                  className="w-full px-4 py-2 border border-[#D4D4D6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D2D2F]"
                  placeholder="Enter photo title (will use filename if empty)"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Category</label>
                <select
                  value={uploadForm.categoryId}
                  onChange={(e) => setUploadForm({ ...uploadForm, categoryId: e.target.value })}
                  className="w-full px-4 py-2 border border-[#D4D4D6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D2D2F] bg-white"
                >
                  <option value="">No category</option>
                  {categories?.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-3">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={uploadForm.featured}
                    onChange={(e) => setUploadForm({ ...uploadForm, featured: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-[#2D2D2F] rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#2D2D2F]"></div>
                </label>
                <span className="text-sm font-medium text-[#2D2D2F]">Featured on Home Page</span>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 text-[#6B6B6E] hover:text-[#2D2D2F]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className="px-4 py-2 bg-[#2D2D2F] text-white rounded-xl hover:bg-[#1A1A1B] disabled:opacity-50"
                >
                  {isUploading ? 'Uploading...' : 'Upload'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Upload Modal */}
      {showBulkUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-2xl shadow-xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-[#2D2D2F] mb-4">Mass Upload Photos</h2>
            <form onSubmit={handleBulkUploadSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Select Images</label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => setBulkUploadForm({ ...bulkUploadForm, files: Array.from(e.target.files || []) })}
                  className="w-full"
                  required
                />
                <p className="text-xs text-[#6B6B6E] mt-1">You can select multiple images at once.</p>
              </div>
              
              {bulkUploadForm.files.length > 0 && (
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-sm font-medium text-[#2D2D2F] mb-2">Selected Files ({bulkUploadForm.files.length}):</p>
                  <div className="max-h-32 overflow-y-auto space-y-1">
                    {bulkUploadForm.files.map((file, index) => (
                      <div key={index} className="text-xs text-[#6B6B6E] flex items-center gap-2">
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                        </svg>
                        {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Category</label>
                <select
                  value={bulkUploadForm.categoryId}
                  onChange={(e) => setBulkUploadForm({ ...bulkUploadForm, categoryId: e.target.value })}
                  className="w-full px-4 py-2 border border-[#D4D4D6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D2D2F] bg-white"
                >
                  <option value="">No category</option>
                  {categories?.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              
              <div className="flex items-center gap-3">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bulkUploadForm.featured}
                    onChange={(e) => setBulkUploadForm({ ...bulkUploadForm, featured: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-[#2D2D2F] rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#2D2D2F]"></div>
                </label>
                <span className="text-sm font-medium text-[#2D2D2F]">Feature all on Home Page</span>
              </div>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-sm text-blue-800">
                  <strong>Note:</strong> All photos will be uploaded without titles. The filename will be used for identification.
                </p>
              </div>
              
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowBulkUploadModal(false)}
                  className="px-4 py-2 text-[#6B6B6E] hover:text-[#2D2D2F]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isBulkUploading}
                  className="px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:opacity-50"
                >
                  {isBulkUploading ? 'Uploading...' : `Upload ${bulkUploadForm.files.length} Photos`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingPhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-xl font-bold text-[#2D2D2F] mb-4">Edit Photo</h2>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Title</label>
                <input
                  type="text"
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  className="w-full px-4 py-2 border border-[#D4D4D6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D2D2F]"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Description</label>
                <textarea
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  className="w-full px-4 py-2 border border-[#D4D4D6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D2D2F]"
                  rows={3}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#2D2D2F] mb-2">Categories</label>
                <div className="flex flex-wrap gap-2">
                  {categories?.map((cat) => (
                    <label 
                      key={cat.id} 
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border cursor-pointer transition-colors ${
                        editForm.categoryIds.includes(cat.id)
                          ? 'bg-[#2D2D2F] text-white border-[#2D2D2F]'
                          : 'bg-white text-[#2D2D2F] border-[#D4D4D6] hover:border-[#2D2D2F]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={editForm.categoryIds.includes(cat.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setEditForm({ ...editForm, categoryIds: [...editForm.categoryIds, cat.id] });
                          } else {
                            setEditForm({ ...editForm, categoryIds: editForm.categoryIds.filter(id => id !== cat.id) });
                          }
                        }}
                        className="sr-only"
                      />
                      <span className="text-sm">{cat.name}</span>
                    </label>
                  ))}
                </div>
                {(!categories || categories.length === 0) && (
                  <p className="text-xs text-[#6B6B6E]">No categories available. Create one first.</p>
                )}
              </div>
              <div className="flex items-center gap-3">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editForm.featured}
                    onChange={(e) => setEditForm({ ...editForm, featured: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-[#2D2D2F] rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#2D2D2F]"></div>
                </label>
                <span className="text-sm font-medium text-[#2D2D2F]">Featured on Home Page</span>
              </div>
              <div className="border-t border-[#E6E6E8] pt-4">
                <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Replace Image (Optional)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setEditForm({ ...editForm, file: e.target.files?.[0] || null })}
                  className="w-full text-sm text-[#6B6B6E]"
                />
                <p className="text-xs text-[#6B6B6E] mt-1">Upload a new file to replace the current image.</p>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setEditingPhoto(null)}
                  className="px-4 py-2 text-[#6B6B6E] hover:text-[#2D2D2F]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#2D2D2F] text-white rounded-xl hover:bg-[#1A1A1B]"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
