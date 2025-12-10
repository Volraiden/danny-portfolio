'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Image from 'next/image';

interface DevProject {
  id: number;
  title: string;
  description: string;
  website?: string | null;
  github?: string | null;
  createdAt: string;
}

export default function DevProjectList() {
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  const [editingProject, setEditingProject] = useState<DevProject | null>(null);
  const [createForm, setCreateForm] = useState({
    title: '',
    description: '',
    website: '',
    github: '',
  });
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    website: '',
    github: '',
  });

  const { data: projects, isLoading } = useQuery<DevProject[]>({
    queryKey: ['dev-projects'],
    queryFn: async () => {
      const res = await fetch('/api/admin/dev-projects');
      if (!res.ok) throw new Error('Failed to fetch dev projects');
      return res.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof createForm) => {
      const res = await fetch('/api/admin/dev-projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Create failed');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dev-projects'] });
      setIsCreating(false);
      setCreateForm({
        title: '',
        description: '',
        website: '',
        github: '',
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: { id: number; formData: typeof editForm }) => {
      const res = await fetch(`/api/admin/dev-projects/${data.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data.formData),
      });
      if (!res.ok) throw new Error('Update failed');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dev-projects'] });
      setEditingProject(null);
      setEditForm({
        title: '',
        description: '',
        website: '',
        github: '',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/dev-projects/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Delete failed');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dev-projects'] });
    },
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.title || !createForm.description) return;

    createMutation.mutate(createForm);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;

    updateMutation.mutate({ id: editingProject.id, formData: editForm });
  };

  if (isLoading) return <div className="p-8 text-center">Loading dev projects...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-[#2D2D2F]">Dev Projects</h1>
        <button
          onClick={() => {
            setIsCreating(true);
            setCreateForm({
              title: '',
              description: '',
              website: '',
              github: '',
            });
          }}
          className="px-4 py-2 bg-[#2D2D2F] text-white rounded-xl font-medium hover:bg-[#1A1A1B] transition-colors"
        >
          New Project
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects?.map((project) => (
          <div
            key={project.id}
            className="group bg-white rounded-2xl border border-[#E6E6E8] shadow-sm overflow-hidden hover:shadow-md transition-all"
          >
            <div className="p-4 flex flex-col h-full">
              <h2 className="text-lg font-semibold text-[#2D2D2F] mb-1">{project.title}</h2>
              <p className="text-sm text-[#6B6B6E] line-clamp-3 mb-3">{project.description}</p>

              <div className="mt-auto flex flex-wrap gap-2 mb-3">
                {project.website && (
                  <a
                    href={project.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#E6E6E8] text-[#2D2D2F] hover:bg-[#D4D4D6] transition-colors"
                  >
                    Visit Site
                  </a>
                )}
                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#2D2D2F] text-white hover:bg-[#1A1A1B] transition-colors"
                  >
                    GitHub
                  </a>
                )}
              </div>

              <div className="flex justify-end gap-3 mt-2">
                <button
                  onClick={() => {
                    setEditingProject(project);
                    setEditForm({
                      title: project.title,
                      description: project.description,
                      website: project.website || '',
                      github: project.github || '',
                    });
                  }}
                  className="text-sm font-medium text-[#2D2D2F] hover:text-[#1A1A1B]"
                >
                  Edit
                </button>
                <button
                  onClick={() => {
                    if (confirm('Delete this project?')) {
                      deleteMutation.mutate(project.id);
                    }
                  }}
                  className="text-sm font-medium text-red-600 hover:text-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {projects?.length === 0 && (
        <div className="text-center py-20 text-[#6B6B6E]">
          No dev projects found. Create your first project!
        </div>
      )}

      {/* Create Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-xl font-bold text-[#2D2D2F] mb-4">New Dev Project</h2>
            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Title</label>
                <input
                  type="text"
                  value={createForm.title}
                  onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                  className="w-full px-4 py-2 border border-[#D4D4D6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D2D2F]"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Description</label>
                <textarea
                  value={createForm.description}
                  onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                  className="w-full px-4 py-2 border border-[#D4D4D6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D2D2F]"
                  rows={4}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Website (optional)</label>
                <input
                  type="url"
                  value={createForm.website}
                  onChange={(e) => setCreateForm({ ...createForm, website: e.target.value })}
                  className="w-full px-4 py-2 border border-[#D4D4D6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D2D2F]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#2D2D2F] mb-1">GitHub (optional)</label>
                <input
                  type="url"
                  value={createForm.github}
                  onChange={(e) => setCreateForm({ ...createForm, github: e.target.value })}
                  className="w-full px-4 py-2 border border-[#D4D4D6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D2D2F]"
                />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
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

      {/* Edit Modal */}
      {editingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-xl font-bold text-[#2D2D2F] mb-4">Edit Dev Project</h2>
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
                  rows={4}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Website (optional)</label>
                <input
                  type="url"
                  value={editForm.website}
                  onChange={(e) => setEditForm({ ...editForm, website: e.target.value })}
                  className="w-full px-4 py-2 border border-[#D4D4D6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D2D2F]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#2D2D2F] mb-1">GitHub (optional)</label>
                <input
                  type="url"
                  value={editForm.github}
                  onChange={(e) => setEditForm({ ...editForm, github: e.target.value })}
                  className="w-full px-4 py-2 border border-[#D4D4D6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D2D2F]"
                />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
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
