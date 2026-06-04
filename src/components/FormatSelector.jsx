'use client';

export default function FormatSelector({ formats, onChange, disabled }) {
  const options = [
    { id: 'markdown', label: 'Markdown', ext: 'md' },
    { id: 'json', label: 'JSON', ext: 'json' },
    { id: 'html', label: 'HTML', ext: 'html' },
    { id: 'pdf', label: 'Tagged PDF', ext: 'pdf' }
  ];

  const handleToggle = (id) => {
    if (disabled) return;
    
    if (formats.includes(id)) {
      // Don't allow unchecking the last format
      if (formats.length > 1) {
        onChange(formats.filter(f => f !== id));
      }
    } else {
      onChange([...formats, id]);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', marginTop: '2rem' }}>
      <h3 style={{ marginBottom: '1rem' }}>Output Formats</h3>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        {options.map(opt => (
          <label 
            key={opt.id} 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem',
              cursor: disabled ? 'not-allowed' : 'pointer',
              opacity: disabled ? 0.6 : 1,
              padding: '0.5rem 1rem',
              background: formats.includes(opt.id) ? 'rgba(67, 97, 238, 0.15)' : 'rgba(255, 255, 255, 0.05)',
              border: `1px solid ${formats.includes(opt.id) ? 'var(--primary)' : 'var(--border-color)'}`,
              borderRadius: 'var(--border-radius-sm)',
              transition: 'all 0.2s'
            }}
          >
            <input 
              type="checkbox" 
              checked={formats.includes(opt.id)} 
              onChange={() => handleToggle(opt.id)}
              disabled={disabled}
              style={{ accentColor: 'var(--primary)' }}
            />
            {opt.label}
          </label>
        ))}
      </div>
    </div>
  );
}
