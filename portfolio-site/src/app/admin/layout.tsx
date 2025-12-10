import type { Metadata } from 'next';
import AdminNav from '@/components/admin/AdminNav';
import StarField from '@/components/StarField';

export const metadata: Metadata = {
  title: 'Admin Panel | Daniel Lee Buckley',
  description: 'Admin dashboard for managing portfolio content',
  robots: 'noindex, nofollow',
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#F7F7F8] flex relative">
      {/* Star field for dark mode */}
      <StarField />
      
      {/* Sidebar Navigation */}
      <AdminNav />
      
      {/* Main Content */}
      <div className="flex-1 ml-64 relative z-10">
        {children}
      </div>
    </div>
  );
}
