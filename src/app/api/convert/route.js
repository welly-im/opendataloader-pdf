import { NextResponse } from 'next/server';
import { getBatchDirs } from '@/lib/fileManager';
import { processPdfs } from '@/lib/converter';
import fs from 'fs';
import path from 'path';

export async function POST(req) {
  try {
    const body = await req.json();
    const { batchId, formats } = body;

    if (!batchId) {
      return NextResponse.json({ error: 'Missing batchId' }, { status: 400 });
    }

    const { inputDir, outputDir } = getBatchDirs(batchId);

    if (!fs.existsSync(inputDir)) {
      return NextResponse.json({ error: 'Batch not found or expired' }, { status: 404 });
    }

    // Read all files in the input directory
    const files = fs.readdirSync(inputDir).filter(f => f.toLowerCase().endsWith('.pdf'));
    
    if (files.length === 0) {
      return NextResponse.json({ error: 'No PDFs found in batch' }, { status: 400 });
    }

    const inputPaths = files.map(file => path.join(inputDir, file));
    
    // Default to markdown and json if no formats specified
    const targetFormats = formats && formats.length > 0 ? formats : ['markdown', 'json'];

    // Convert the batch
    const { results: rawResults, debugInfo } = await processPdfs(inputPaths, outputDir, targetFormats);

    // Format the results for the frontend
    const results = rawResults.map(res => {
      const formattedOutputs = {};
      
      for (const [format, filePath] of Object.entries(res.outputs)) {
        // Create a URL path for downloading the file
        const fileName = path.basename(filePath);
        formattedOutputs[format] = `/api/download/${batchId}/${fileName}`;
      }

      return {
        id: res.originalName,
        fileName: res.originalName,
        status: res.success ? 'done' : 'error',
        outputs: formattedOutputs
      };
    });

    return NextResponse.json({
      status: 'done',
      batchId,
      results,
      debugInfo
    });

  } catch (error) {
    console.error('Conversion error:', error);
    return NextResponse.json({ error: 'Failed to convert files' }, { status: 500 });
  }
}
