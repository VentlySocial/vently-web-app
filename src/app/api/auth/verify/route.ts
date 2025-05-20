import { NextResponse } from 'next/server';
import { config } from '@/app/auth';
import NextAuth from 'next-auth';

export async function POST(request: Request) {
  try {
    const { phoneNumber, code } = await request.json();

    if (!phoneNumber) {
      return NextResponse.json(
        { error: 'Phone number is required' },
        { status: 400 }
      );
    }

    const { signIn } = NextAuth(config);

    const session = await signIn('credentials', {
      phoneNumber,
      code,
      redirect: false,
    });

    if (!session?.ok) {
      return NextResponse.json(
        { error: 'Authentication failed' },
        { status: 401 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error in send verification endpoint:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 