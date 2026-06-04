import fs from 'fs';
import path from 'path';
import os from 'os';
import crypto from 'crypto';

const TEMP_BASE_DIR = path.join(os.tmpdir(), 'opendataloader-converter');

export function createBatchDir() {
  const batchId = crypto.randomUUID();
  const inputDir = path.join(TEMP_BASE_DIR, batchId, 'input');
  const outputDir = path.join(TEMP_BASE_DIR, batchId, 'output');
  
  fs.mkdirSync(inputDir, { recursive: true });
  fs.mkdirSync(outputDir, { recursive: true });
  
  return { batchId, inputDir, outputDir };
}

export function getBatchDirs(batchId) {
  return {
    inputDir: path.join(TEMP_BASE_DIR, batchId, 'input'),
    outputDir: path.join(TEMP_BASE_DIR, batchId, 'output')
  };
}

export async function saveFile(file, dir) {
  const buffer = Buffer.from(await file.arrayBuffer());
  const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_');
  const filePath = path.join(dir, safeName);
  fs.writeFileSync(filePath, buffer);
  return {
    name: safeName,
    path: filePath,
    size: file.size
  };
}

export function cleanupBatch(batchId) {
  const batchDir = path.join(TEMP_BASE_DIR, batchId);
  if (fs.existsSync(batchDir)) {
    fs.rmSync(batchDir, { recursive: true, force: true });
  }
}
