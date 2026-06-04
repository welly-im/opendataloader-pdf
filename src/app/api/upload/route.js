import { NextResponse } from 'next/server';
import { createBatchDir, saveFile } from '@/lib/fileManager';

export async function POST(req) {
  try {
    const formData = await req.formData();
    const files = formData.getAll('files');

    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'No files provided' }, { status: 400 });
    }

    const { batchId, inputDir } = createBatchDir();
    const savedFiles = [];

    for (const file of files) {
      if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
        continue; // Skip non-PDF files
      }
      
      const saved = await saveFile(file, inputDir);
      savedFiles.push({
        id: saved.name, // Using name as ID for simplicity within batch
        name: file.name,
        size: saved.size,
        path: saved.path
      });
    }

    if (savedFiles.length === 0) {
      return NextResponse.json({ error: 'No valid PDF files provided' }, { status: 400 });
    }

    return NextResponse.json({
      batchId,
      files: savedFiles
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Failed to process upload' }, { status: 500 });
  }
}
