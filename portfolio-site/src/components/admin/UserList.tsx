'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface User {
  id: number;
  email: string;
  displayName: string | null;
  role: 'ADMIN' | 'EDITOR';
  createdAt: string;
}

export default function UserList() {
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '', displayName: '', role: 'EDITOR' });

  const { data: users, isLoading } = useQuery<User[]>({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await fetch('/api/admin/users');
      if (!res.ok) throw new Error('Failed to fetch users');
      return res.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Create failed');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setIsCreating(false);
      setFormData({ email: '', password: '', displayName: '', role: 'EDITOR' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Delete failed');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  if (isLoading) return <div className="p-8 text-center">Loading users...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-[#2D2D2F]">Users</h1>
        <button
          onClick={() => setIsCreating(true)}
          className="px-4 py-2 bg-[#2D2D2F] text-white rounded-xl font-medium hover:bg-[#1A1A1B] transition-colors"
        >
          Add User
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#E6E6E8] overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-[#F7F7F8] border-b border-[#E6E6E8]">
            <tr>
              <th className="px-6 py-4 text-sm font-semibold text-[#2D2D2F]">User</th>
              <th className="px-6 py-4 text-sm font-semibold text-[#2D2D2F]">Role</th>
              <th className="px-6 py-4 text-sm font-semibold text-[#2D2D2F]">Joined</th>
              <th className="px-6 py-4 text-sm font-semibold text-[#2D2D2F]">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6E6E8]">
            {users?.map((user) => (
              <tr key={user.id} className="hover:bg-[#F7F7F8]/50">
                <td className="px-6 py-4">
                  <div className="font-medium text-[#2D2D2F]">{user.displayName || 'Unnamed'}</div>
                  <div className="text-xs text-[#6B6B6E]">{user.email}</div>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    user.role === 'ADMIN' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {user.role}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-[#6B6B6E]">
                  {new Date(user.createdAt).toLocaleDateString()}
                </td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => {
                      if (confirm('Delete this user?')) deleteMutation.mutate(user.id);
                    }}
                    className="text-red-600 hover:text-red-700 font-medium text-sm"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-xl font-bold text-[#2D2D2F] mb-4">Add User</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2 border border-[#D4D4D6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D2D2F]"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Name</label>
                <input
                  type="text"
                  value={formData.displayName}
                  onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                  className="w-full px-4 py-2 border border-[#D4D4D6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D2D2F]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Password</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-4 py-2 border border-[#D4D4D6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D2D2F]"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#2D2D2F] mb-1">Role</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
                  className="w-full px-4 py-2 border border-[#D4D4D6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2D2D2F]"
                >
                  <option value="EDITOR">Editor</option>
                  <option value="ADMIN">Admin</option>
                </select>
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
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
