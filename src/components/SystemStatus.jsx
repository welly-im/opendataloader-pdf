'use client';
import { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';

export default function SystemStatus() {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/health')
      .then(res => res.json())
      .then(data => {
        setStatus(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to fetch system status', err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="glass-panel" style={{ padding: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
        <Loader2 className="animate-spin" size={16} /> Checking system requirements...
      </div>
    );
  }

  if (!status) return null;

  return (
    <div className="glass-panel" style={{ padding: '1rem', display: 'flex', gap: '2rem', alignItems: 'center', fontSize: '0.9rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span style={{ color: 'var(--text-secondary)' }}>Java:</span>
        {status.java?.ok ? (
          <span style={{ color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <CheckCircle2 size={16} /> {status.java.version}
          </span>
        ) : (
          <span style={{ color: 'var(--error)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <XCircle size={16} /> {status.java?.version || 'Not Installed'}
          </span>
        )}
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <span style={{ color: 'var(--text-secondary)' }}>Node:</span>
        {status.node?.ok ? (
          <span style={{ color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <CheckCircle2 size={16} /> {status.node.version}
          </span>
        ) : (
          <span style={{ color: 'var(--error)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <XCircle size={16} /> {status.node?.version || 'Invalid'}
          </span>
        )}
      </div>
    </div>
  );
}
