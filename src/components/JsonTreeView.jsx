'use client';
import { useState, useEffect } from 'react';

export default function JsonTreeView({ data }) {
  const [isExpanded, setIsExpanded] = useState(true);

  if (typeof data !== 'object' || data === null) {
    return <span style={{ color: 'var(--text-primary)' }}>{JSON.stringify(data)}</span>;
  }

  if (Array.isArray(data)) {
    return (
      <div style={{ paddingLeft: '1rem', borderLeft: '1px solid var(--border-color)', margin: '0.2rem 0' }}>
        <div 
          onClick={() => setIsExpanded(!isExpanded)} 
          style={{ cursor: 'pointer', color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '0.2rem' }}
        >
          {isExpanded ? '▼' : '▶'} Array [{data.length}]
        </div>
        {isExpanded && data.map((item, i) => (
          <div key={i} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.2rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>{i}:</span>
            <JsonTreeView data={item} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div style={{ paddingLeft: '1rem', borderLeft: '1px solid var(--border-color)', margin: '0.2rem 0' }}>
      <div 
        onClick={() => setIsExpanded(!isExpanded)} 
        style={{ cursor: 'pointer', color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '0.2rem' }}
      >
        {isExpanded ? '▼' : '▶'} Object {'{...}'}
      </div>
      {isExpanded && Object.entries(data).map(([key, value]) => (
        <div key={key} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.2rem' }}>
          <span style={{ color: 'var(--primary)' }}>"{key}":</span>
          <JsonTreeView data={value} />
        </div>
      ))}
    </div>
  );
}
