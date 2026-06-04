'use client';
import { Play, Download } from 'lucide-react';

export default function ConvertButton({ 
  onConvert, 
  onDownloadAll, 
  isConverting, 
  hasFiles, 
  hasResults,
  batchId 
}) {
  return (
    <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem', justifyContent: 'center' }}>
      <button 
        className="btn btn-primary" 
        onClick={onConvert}
        disabled={!hasFiles || isConverting}
        style={{ minWidth: '200px' }}
      >
        <Play size={18} fill="currentColor" />
        {isConverting ? 'Converting...' : 'Convert All'}
      </button>

      {hasResults && batchId && (
        <a 
          href={`/api/download-all/${batchId}`}
          className="btn btn-outline"
        >
          <Download size={18} /> Download ZIP
        </a>
      )}
    </div>
  );
}
