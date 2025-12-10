import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// Incident history for the public status page
// Reads from the Setting table where admin stores maintenance patches
export async function GET() {
  try {
    // Try to get incidents from the database first
    const setting = await prisma.setting.findUnique({
      where: { key: 'status_incidents' }
    });

    if (setting?.value && typeof setting.value === 'object' && 'incidents' in setting.value) {
      const incidents = (setting.value as any).incidents || [];
      return NextResponse.json({ incidents });
    }
  } catch (error) {
    console.error('Failed to fetch incidents from database:', error);
  }

  // Fallback to hardcoded incidents if database fails or no data exists
  const incidents = [
    {
      id: 'inc-1',
      title: 'Database connectivity degradation',
      startedAt: '2025-12-04T10:15:00Z',
      resolvedAt: '2025-12-04T10:52:00Z',
      status: 'resolved',
      impact: 'degraded',
      services: ['Database', 'Portfolio Site'],
      summary:
        'Elevated error rates when saving new photos due to transient Supabase connection issues.',
    },
    {
      id: 'inc-2',
      title: 'Image processing delay',
      startedAt: '2025-11-27T18:02:00Z',
      resolvedAt: '2025-11-27T18:26:00Z',
      status: 'resolved',
      impact: 'minor',
      services: ['Media & Uploads'],
      summary:
        'Sharp worker restart caused a temporary delay in generating thumbnails for new uploads.',
    },
    {
      id: 'inc-3',
      title: 'Planned maintenance',
      startedAt: '2025-11-15T22:00:00Z',
      resolvedAt: '2025-11-15T22:20:00Z',
      status: 'maintenance',
      impact: 'none',
      services: ['Portfolio Site', 'Database'],
      summary:
        'Short maintenance window to update dependencies and run database migrations.',
    },
  ];

  return NextResponse.json({ incidents });
}
