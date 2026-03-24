import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    groqKey: process.env.GROQ_API_KEY ? '✅ Key found' : '❌ Key MISSING',
  });
}
