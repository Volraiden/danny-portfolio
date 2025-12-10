import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { processUpload } from '@/lib/media';
import { isAuthenticated } from '@/lib/auth';

export async function GET(request: NextRequest) {
  if (!await isAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const projects = await prisma.devProject.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json(projects);
}

export async function POST(request: NextRequest) {
  if (!await isAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { title, description, website, github } = body;

    if (!title || !description) {
      return NextResponse.json({ error: 'Title and description are required' }, { status: 400 });
    }

    const project = await prisma.devProject.create({
      data: {
        title,
        description,
        website: website || null,
        github: github || null,
      },
    });

    return NextResponse.json({ success: true, project });
  } catch (error) {
    console.error('Create dev project error:', error);
    return NextResponse.json({ error: 'Create failed' }, { status: 500 });
  }
}
