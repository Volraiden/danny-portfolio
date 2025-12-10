'use client';

import { useQuery } from '@tanstack/react-query';

interface ContactSubmission {
  id: number;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  createdAt: string;
}

export default function ContactList() {
  const { data: submissions, isLoading } = useQuery<ContactSubmission[]>({
    queryKey: ['contacts'],
    queryFn: async () => {
      const res = await fetch('/api/admin/contacts');
      if (!res.ok) throw new Error('Failed to fetch contacts');
      return res.json();
    },
  });

  if (isLoading) return <div className="p-8 text-center">Loading messages...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-[#2D2D2F]">Messages</h1>
        <div className="text-sm text-[#6B6B6E]">
          {submissions?.length || 0} messages
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#E6E6E8] overflow-hidden">
        <div className="divide-y divide-[#E6E6E8]">
          {submissions?.map((submission) => (
            <div key={submission.id} className="p-6 hover:bg-[#F7F7F8]/50 transition-colors">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-semibold text-[#2D2D2F]">{submission.subject || 'No Subject'}</h3>
                  <div className="text-sm text-[#6B6B6E]">
                    From: <span className="font-medium text-[#2D2D2F]">{submission.name}</span> ({submission.email})
                  </div>
                </div>
                <span className="text-xs text-[#C9C9CC]">
                  {new Date(submission.createdAt).toLocaleString()}
                </span>
              </div>
              <p className="text-[#6B6B6E] mt-4 whitespace-pre-wrap bg-[#F7F7F8] p-4 rounded-xl text-sm">
                {submission.message}
              </p>
            </div>
          ))}
          {submissions?.length === 0 && (
            <div className="p-8 text-center text-[#6B6B6E]">No messages yet.</div>
          )}
        </div>
      </div>
    </div>
  );
}
