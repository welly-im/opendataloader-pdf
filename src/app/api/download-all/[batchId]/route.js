import { getBatchDirs } from '@/lib/fileManager';
import fs from 'fs';
import path from 'path';
const archiver = require('archiver');

export async function GET(req, { params }) {
  const { batchId } = await params;

  if (!batchId) {
    return new Response('Missing batchId', { status: 400 });
  }

  const { outputDir } = getBatchDirs(batchId);

  if (!fs.existsSync(outputDir)) {
    return new Response('Batch output not found', { status: 404 });
  }

  // Create a TransformStream to stream the ZIP back to the client
  const stream = new TransformStream();
  const writer = stream.writable.getWriter();
  
  const archive = archiver('zip', { zlib: { level: 5 } });

  // Pipe the archive to the stream writer
  archive.on('data', chunk => writer.write(chunk));
  archive.on('error', err => {
    console.error('Archiver error:', err);
    writer.abort(err);
  });
  archive.on('end', () => writer.close());

  // Append all files in the output directory
  const files = fs.readdirSync(outputDir);
  for (const file of files) {
    archive.file(path.join(outputDir, file), { name: file });
  }

  // Finalize the archive (this will close the stream when done)
  archive.finalize();

  return new Response(stream.readable, {
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="opendataloader-results-${batchId.substring(0, 8)}.zip"`
    }
  });
}
