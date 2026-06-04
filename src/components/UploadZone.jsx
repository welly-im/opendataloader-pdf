'use client';
import { useState, useRef } from 'react';
import { UploadCloud } from 'lucide-react';

export default function UploadZone({ onFilesAdded, isUploading }) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesAdded(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesAdded(Array.from(e.target.files));
    }
  };

  return (
    <div 
      className={`glass-panel ${isDragging ? 'dragging' : ''}`}
      style={{ 
        padding: '3rem', 
        textAlign: 'center', 
        borderStyle: isDragging ? 'solid' : 'dashed',
        borderColor: isDragging ? 'var(--primary)' : 'var(--border-color)',
        transition: 'all 0.3s ease',
        cursor: isUploading ? 'not-allowed' : 'pointer',
        opacity: isUploading ? 0.6 : 1
      }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => !isUploading && fileInputRef.current?.click()}
    >
      <input 
        type="file" 
        multiple 
        accept=".pdf" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        style={{ display: 'none' }} 
        disabled={isUploading}
      />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
        <div style={{ 
          background: 'rgba(67, 97, 238, 0.1)', 
          padding: '1rem', 
          borderRadius: '50%',
          color: 'var(--primary)'
        }}>
          <UploadCloud size={48} />
        </div>
        <div>
          <h3 style={{ marginBottom: '0.5rem' }}>Drag & drop PDF files here</h3>
          <p style={{ color: 'var(--text-secondary)' }}>or click to browse from your computer</p>
        </div>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '1rem' }}>
          Supports batch upload — no size limit
        </div>
      </div>
    </div>
  );
}
