import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { z } from 'zod';

const contactSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  subject: z.string().optional(),
  message: z.string().min(1),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = contactSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    }

    const { name, email, subject, message } = result.data;

    // Get IP
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0] || 'unknown';
    const userAgent = request.headers.get('user-agent');

    // Save to DB
    await prisma.contactSubmission.create({
      data: {
        name,
        email,
        subject: subject || 'No Subject',
        message,
        ipAddress: ip,
        userAgent,
      }
    });

    // Send email via SMTP (Optional, if configured)
    // await sendEmailNotification(...)

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Contact error:', error);
    return NextResponse.json({ error: 'Submission failed' }, { status: 500 });
  }
}
