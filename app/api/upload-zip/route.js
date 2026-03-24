import { NextResponse } from 'next/server';
import { parseZip } from '@/lib/codeParser';

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get('zip');
    
    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const context = parseZip(buffer, file.name);
    
    return NextResponse.json(context);
  } catch (err) {
    console.error('upload-zip error:', err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
