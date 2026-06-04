import { getBatchDirs } from '@/lib/fileManager';
import fs from 'fs';
import path from 'path';

export async function GET(req, { params }) {
  const { batchId, fileName } = await params;

  if (!batchId || !fileName) {
    return new Response('Missing parameters', { status: 400 });
  }

  const { outputDir } = getBatchDirs(batchId);
  
  // Basic security to prevent directory traversal
  const safeFileName = path.basename(fileName);
  const filePath = path.join(outputDir, safeFileName);

  if (!fs.existsSync(filePath)) {
    return new Response('File not found', { status: 404 });
  }

  const fileStats = fs.statSync(filePath);
  const fileStream = fs.createReadStream(filePath);

  let contentType = 'application/octet-stream';
  if (safeFileName.endsWith('.json')) contentType = 'application/json';
  if (safeFileName.endsWith('.md')) contentType = 'text/markdown';
  if (safeFileName.endsWith('.html')) contentType = 'text/html';
  if (safeFileName.endsWith('.pdf')) contentType = 'application/pdf';

  return new Response(fileStream, {
    headers: {
      'Content-Type': contentType,
      'Content-Length': fileStats.size.toString(),
      'Content-Disposition': `attachment; filename="${safeFileName}"`
    }
  });
}
