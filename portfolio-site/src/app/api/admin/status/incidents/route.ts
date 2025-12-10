import { NextResponse, NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { isAuthenticated } from '@/lib/auth';

export async function GET() {
  if (!await isAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const setting = await prisma.setting.findUnique({
      where: { key: 'status_incidents' }
    });

    const incidents = setting?.value && typeof setting.value === 'object' && 'incidents' in setting.value
      ? (setting.value as any).incidents || []
      : [];

    return NextResponse.json({ incidents });
  } catch (err) {
    console.error('Failed to fetch incidents:', err);
    return NextResponse.json({ error: 'Failed to fetch incidents' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!await isAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    console.log('POST /api/admin/status/incidents body:', body);
    const { title, summary, services, windowStart, windowEnd, status, impact, action } = body;

    // Validate required fields for new incidents
    if (action !== 'resolve' && (!title || !summary || !services || !Array.isArray(services) || !status || !impact)) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Load existing incidents
    const setting = await prisma.setting.findUnique({
      where: { key: 'status_incidents' }
    });

    let incidents = setting?.value && typeof setting.value === 'object' && 'incidents' in setting.value
      ? (setting.value as any).incidents || []
      : [];

    let updatedIncidents = [...incidents];

    if (action === 'resolve' && body.id) {
      // Mark an existing incident as resolved
      const index = updatedIncidents.findIndex((inc: any) => inc.id === body.id);
      if (index !== -1) {
        updatedIncidents[index] = {
          ...updatedIncidents[index],
          status: 'resolved',
          resolvedAt: new Date().toISOString()
        };
      }
    } else {
      // Create new incident
      const newIncident = {
        id: `inc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        title,
        summary,
        services,
        startedAt: windowStart || new Date().toISOString(),
        resolvedAt: windowEnd || undefined,
        status, // 'outage' | 'degraded' | 'operational' | 'maintenance'
        impact, // 'none' | 'minor' | 'degraded'
      };

      updatedIncidents.unshift(newIncident); // Add to beginning (newest first)
    }

    // Save back to Setting table
    await prisma.setting.upsert({
      where: { key: 'status_incidents' },
      update: {
        value: { incidents: updatedIncidents }
      },
      create: {
        key: 'status_incidents',
        value: { incidents: updatedIncidents }
      }
    });

    return NextResponse.json({ incidents: updatedIncidents });
  } catch (err) {
    console.error('Failed to save incident:', err);
    return NextResponse.json({ error: 'Failed to save incident' }, { status: 500 });
  }
}
