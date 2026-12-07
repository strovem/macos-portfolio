import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import {
  validateContactPayload,
  readSmtpConfig,
  buildContactMailtoHref,
} from '@/lib/contactMail';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { success: false, error: 'Invalid request body.' },
        { status: 400 }
      );
    }

    const validated = validateContactPayload(body as Record<string, unknown>);
    if (!validated.ok) {
      return NextResponse.json(
        { success: false, error: validated.error },
        { status: 400 }
      );
    }

    const { name, email, message, channel } = validated.data;
    const smtp = readSmtpConfig();
    const mailtoHref = buildContactMailtoHref({
      name,
      email,
      message,
      channel,
      to: smtp?.to,
    });

    if (!smtp) {
      return NextResponse.json(
        {
          success: false,
          code: 'SMTP_NOT_CONFIGURED',
          error:
            'Direct mail server is not configured yet. Please send via your email app below.',
          mailtoHref,
        },
        { status: 503 }
      );
    }

    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      auth: {
        user: smtp.user,
        pass: smtp.pass,
      },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
    });

    const channelTitle =
      channel === 'collaboration' ? 'Project & Collaboration' : 'Direct Portfolio Message';

    try {
      await transporter.sendMail({
        from: `"Hüseyin Korumtaş Portfolio" <${smtp.from}>`,
        to: smtp.to,
        replyTo: `"${name.replace(/"/g, '')}" <${email}>`,
        subject: `[korumtas.com] ${channelTitle} — ${name}`,
        text: `Name: ${name}\nEmail: ${email}\nChannel: ${channelTitle}\n\n${message}`,
      });
    } catch {
      return NextResponse.json(
        {
          success: false,
          code: 'SMTP_SEND_FAILED',
          error: 'Could not reach mail server right now. Use direct email below.',
          mailtoHref,
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Message delivered successfully.',
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: 'Internal server error processing contact submission.' },
      { status: 500 }
    );
  }
}
