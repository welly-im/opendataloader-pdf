'use client';
import { FileText, Trash2, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

export default function FileQueue({ files, onRemove, isConverting }) {
  if (files.length === 0) return null;

  const formatSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div style={{ marginTop: '2rem' }}>
      <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        File Queue <span style={{ 
          background: 'var(--surface-color-light)', 
          padding: '2px 8px', 
          borderRadius: '12px',
          fontSize: '0.8rem'
        }}>{files.length}</span>
      </h3>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {files.map((file, idx) => (
          <div key={idx} className="glass-panel" style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            padding: '1rem',
            borderRadius: 'var(--border-radius-md)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', overflow: 'hidden' }}>
              <FileText size={20} color="var(--primary)" />
              <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {file.name}
                </span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {formatSize(file.size)}
                </span>
              </div>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              {file.status === 'done' && <CheckCircle2 size={20} color="var(--accent)" />}
              {file.status === 'error' && <AlertCircle size={20} color="var(--error)" />}
              {(file.status === 'processing' || isConverting) && <Loader2 className="animate-spin" size={20} color="var(--primary)" />}
              
              {!isConverting && file.status !== 'done' && (
                <button onClick={() => onRemove(idx)} className="btn-icon btn-danger" title="Remove file">
                  <Trash2 size={18} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
