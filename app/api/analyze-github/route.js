import { NextResponse } from 'next/server';
import { parseGithub } from '@/lib/codeParser';

export async function POST(req) {
  try {
    const { url } = await req.json();
    if (!url) {
      return NextResponse.json({ error: 'GitHub URL required' }, { status: 400 });
    }
    const context = await parseGithub(url);
    return NextResponse.json(context);
  } catch (err) {
    console.error('analyze-github error:', err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
