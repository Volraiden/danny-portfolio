'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';

interface Stats {
  photos: number;
  categories: number;
  users: number;
  messages: number;
  unreadMessages: number;
  syncedOrphans: number;
}

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery<Stats>({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const res = await fetch('/api/admin/stats');
      if (!res.ok) throw new Error('Failed to fetch stats');
      return res.json();
    },
  });

  const dashboardStats = [
    { label: 'Total Photos', value: stats?.photos ?? 0, icon: 'photo', change: stats?.syncedOrphans ? `${stats.syncedOrphans} synced` : 'synced' },
    { label: 'Categories', value: stats?.categories ?? 0, icon: 'folder', change: '' },
    { label: 'Users', value: stats?.users ?? 0, icon: 'users', change: '' },
    { label: 'Messages', value: stats?.messages ?? 0, icon: 'mail', change: stats?.unreadMessages ? `${stats.unreadMessages} unread` : '' },
  ];
  return (
    <div className="min-h-screen bg-[#F7F7F8]">
      <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <svg className="w-5 h-5 text-amber-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <p className="text-sm text-amber-800">
            <strong>Security Reminder:</strong> Change default credentials immediately. Enable HTTPS and configure rate limiting before going live.
          </p>
        </div>
      </div>

      <main className="p-4 lg:p-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {dashboardStats.map((stat) => (
            <div key={stat.label} className="bg-white rounded-2xl p-6 shadow-sm border border-[#E6E6E8]">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 bg-[#E6E6E8] rounded-xl flex items-center justify-center">
                  <span className="text-sm text-[#2D2D2F]">{stat.icon}</span>
                </div>
                <span className="text-xs text-[#6B6B6E]">{stat.change}</span>
              </div>
              <p className="text-3xl font-bold text-[#2D2D2F] mb-1">{stat.value}</p>
              <p className="text-sm text-[#6B6B6E]">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E6E6E8]">
            <h2 className="text-lg font-semibold text-[#2D2D2F] mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-3">
              <Link href="/admin/photos/new" className="flex items-center gap-3 px-4 py-3 bg-[#E6E6E8] rounded-xl hover:bg-[#D4D4D6] transition-colors">
                <span className="text-sm font-medium text-[#2D2D2F]">Upload Photo</span>
              </Link>
              <Link href="/admin/categories/new" className="flex items-center gap-3 px-4 py-3 bg-[#E6E6E8] rounded-xl hover:bg-[#D4D4D6] transition-colors">
                <span className="text-sm font-medium text-[#2D2D2F]">New Category</span>
              </Link>
              <Link href="/admin/users/new" className="flex items-center gap-3 px-4 py-3 bg-[#E6E6E8] rounded-xl hover:bg-[#D4D4D6] transition-colors">
                <span className="text-sm font-medium text-[#2D2D2F]">Add User</span>
              </Link>
              <Link href="/admin/settings" className="flex items-center gap-3 px-4 py-3 bg-[#E6E6E8] rounded-xl hover:bg-[#D4D4D6] transition-colors">
                <span className="text-sm font-medium text-[#2D2D2F]">Settings</span>
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#E6E6E8]">
            <h2 className="text-lg font-semibold text-[#2D2D2F] mb-4">System Status</h2>
            <div className="space-y-3">
              {isLoading ? (
                <p className="text-sm text-[#6B6B6E]">Loading...</p>
              ) : (
                <>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                    <span className="text-sm text-[#2D2D2F]">Database synced</span>
                  </div>
                  {stats?.syncedOrphans ? (
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-amber-500 rounded-full" />
                      <span className="text-sm text-[#6B6B6E]">{stats.syncedOrphans} orphaned records cleaned</span>
                    </div>
                  ) : null}
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
