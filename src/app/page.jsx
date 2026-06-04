'use client';
import { useState, useRef } from 'react';
import UploadZone from '@/components/UploadZone';
import FileQueue from '@/components/FileQueue';
import FormatSelector from '@/components/FormatSelector';
import ConvertButton from '@/components/ConvertButton';
import ResultViewer from '@/components/ResultViewer';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export default function Home() {
  const [files, setFiles] = useState([]);
  const [formats, setFormats] = useState(['markdown', 'json']);
  const [isUploading, setIsUploading] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [batchId, setBatchId] = useState(null);
  
  const [error, setError] = useState(null);
  const [results, setResults] = useState(null);
  const [activeResultIdx, setActiveResultIdx] = useState(0);
  const [successMsg, setSuccessMsg] = useState(null);
  const resultsRef = useRef(null);

  const handleFilesAdded = async (newFiles) => {
    setIsUploading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const formData = new FormData();
      newFiles.forEach(file => {
        formData.append('files', file);
      });

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        throw new Error('Upload failed');
      }

      const data = await res.json();
      setBatchId(data.batchId);
      
      setFiles(data.files.map(f => ({ ...f, status: 'pending' })));
      setResults(null);
    } catch (err) {
      setError('Failed to upload files. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveFile = (idx) => {
    setFiles(files.filter((_, i) => i !== idx));
  };

  const handleConvert = async () => {
    if (!batchId || files.length === 0) return;
    
    setIsConverting(true);
    setError(null);
    setSuccessMsg(null);
    
    setFiles(files.map(f => ({ ...f, status: 'processing' })));

    try {
      const res = await fetch('/api/convert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ batchId, formats }),
      });

      if (!res.ok) {
        throw new Error('Conversion failed');
      }

      const data = await res.json();
      
      const updatedFiles = [...files];
      data.results.forEach(result => {
        const fileIdx = updatedFiles.findIndex(f => f.id === result.id);
        if (fileIdx >= 0) {
          updatedFiles[fileIdx] = {
            ...updatedFiles[fileIdx],
            status: result.status,
            outputs: result.outputs
          };
        }
      });
      
      setFiles(updatedFiles);
      const successfulResults = updatedFiles.filter(f => f.outputs && Object.keys(f.outputs).length > 0);
      setResults(successfulResults);
      setActiveResultIdx(0);

      if (successfulResults.length > 0) {
        setSuccessMsg('Konversi selesai! Silakan lihat hasil di bagian bawah.');
        setTimeout(() => {
          resultsRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 300);
      } else {
        const debugStr = data.debugInfo ? `\nDebug Info: Generated files = ${JSON.stringify(data.debugInfo.generatedFiles)}` : '';
        setError('Konversi selesai, tetapi sistem tidak dapat menemukan file hasil.' + debugStr);
      }
    } catch (err) {
      setError('Failed to convert files. Check the console for more details.');
      setFiles(files.map(f => ({ ...f, status: 'error' })));
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      
      {error && (
        <div style={{ 
          background: 'rgba(220, 53, 69, 0.1)', 
          color: 'var(--error)', 
          padding: '1rem', 
          borderRadius: 'var(--border-radius-sm)',
          marginBottom: '2rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {successMsg && (
        <div style={{ 
          background: 'rgba(26, 213, 152, 0.1)', 
          color: 'var(--accent)', 
          padding: '1rem', 
          borderRadius: 'var(--border-radius-sm)',
          marginBottom: '2rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          border: '1px solid rgba(26, 213, 152, 0.2)'
        }}>
          <CheckCircle2 size={20} />
          {successMsg}
        </div>
      )}

      <UploadZone 
        onFilesAdded={handleFilesAdded} 
        isUploading={isUploading || isConverting} 
      />

      {files.length > 0 && (
        <>
          <FormatSelector 
            formats={formats} 
            onChange={setFormats} 
            disabled={isConverting} 
          />
          
          <FileQueue 
            files={files} 
            onRemove={handleRemoveFile} 
            isConverting={isConverting} 
          />

          <ConvertButton 
            onConvert={handleConvert} 
            onDownloadAll={() => {}} // link directly in the component using href
            isConverting={isConverting} 
            hasFiles={files.length > 0 && files.some(f => f.status === 'pending' || f.status === 'error')}
            hasResults={results && results.length > 0}
            batchId={batchId}
          />
        </>
      )}

      {results && results.length > 0 && (
        <div ref={resultsRef} style={{ marginTop: '4rem' }}>
          <h2 style={{ marginBottom: '1.5rem' }}>Results</h2>
          
          {results.length > 1 && (
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              {results.map((res, idx) => (
                <button 
                  key={idx}
                  onClick={() => setActiveResultIdx(idx)}
                  className={activeResultIdx === idx ? 'btn btn-primary' : 'btn btn-outline'}
                  style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                >
                  {res.name}
                </button>
              ))}
            </div>
          )}
          
          <ResultViewer 
            file={results[activeResultIdx]} 
            batchId={batchId} 
          />
        </div>
      )}

    </div>
  );
}
