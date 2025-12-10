import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { deleteMedia, processUpload } from '@/lib/media';
import { isAuthenticated } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!await isAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const projectId = parseInt(id, 10);

  const project = await prisma.devProject.findUnique({
    where: { id: projectId },
  });

  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  }

  return NextResponse.json(project);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!await isAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const projectId = parseInt(id, 10);

  try {
    const data = await request.json();
    const { title, description, website, github } = data;

    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (website !== undefined) updateData.website = website;
    if (github !== undefined) updateData.github = github;

    const project = await prisma.devProject.update({
      where: { id: projectId },
      data: updateData,
    });

    return NextResponse.json({ success: true, project });
  } catch (error) {
    console.error('Update dev project error:', error);
    return NextResponse.json({ error: 'Update failed' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!await isAuthenticated()) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const projectId = parseInt(id, 10);

  try {
    const existing = await prisma.devProject.findUnique({ where: { id: projectId } });
    if (!existing) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    await prisma.devProject.delete({ where: { id: projectId } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete dev project error:', error);
    return NextResponse.json({ error: 'Delete failed' }, { status: 500 });
  }
}
