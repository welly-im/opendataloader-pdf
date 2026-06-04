'use client';
import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import 'highlight.js/styles/github-dark.css'; // or any other highlight.js style
import JsonTreeView from './JsonTreeView';
import { Download, Copy, Check } from 'lucide-react';

export default function ResultViewer({ file, batchId }) {
  const [activeTab, setActiveTab] = useState(Object.keys(file.outputs)[0]);
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!activeTab || !file.outputs[activeTab]) return;
    
    setLoading(true);
    fetch(file.outputs[activeTab])
      .then(res => {
        if (activeTab === 'json') return res.json();
        if (activeTab === 'markdown' || activeTab === 'html') return res.text();
        return res.blob();
      })
      .then(data => {
        setContent(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to fetch content', err);
        setLoading(false);
      });
  }, [activeTab, file.outputs]);

  const handleCopy = () => {
    let textToCopy = '';
    if (activeTab === 'json') {
      textToCopy = JSON.stringify(content, null, 2);
    } else {
      textToCopy = content;
    }
    
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!file || !file.outputs || Object.keys(file.outputs).length === 0) return null;

  return (
    <div className="glass-panel" style={{ marginTop: '2rem', overflow: 'hidden' }}>
      <div style={{ 
        display: 'flex', 
        borderBottom: '1px solid var(--border-color)', 
        background: 'rgba(0,0,0,0.2)' 
      }}>
        {Object.keys(file.outputs).map(format => (
          <button
            key={format}
            onClick={() => setActiveTab(format)}
            style={{
              padding: '1rem 2rem',
              borderBottom: activeTab === format ? '2px solid var(--primary)' : '2px solid transparent',
              color: activeTab === format ? 'var(--text-primary)' : 'var(--text-muted)',
              background: activeTab === format ? 'rgba(255,255,255,0.05)' : 'transparent',
              textTransform: 'uppercase',
              fontSize: '0.85rem',
              fontWeight: 600,
              letterSpacing: '0.05em'
            }}
          >
            {format}
          </button>
        ))}
        
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', paddingRight: '1rem', gap: '0.5rem' }}>
          {(activeTab === 'markdown' || activeTab === 'json') && (
            <button onClick={handleCopy} className="btn-icon" title="Copy to clipboard">
              {copied ? <Check size={18} color="var(--accent)" /> : <Copy size={18} />}
            </button>
          )}
          <a href={file.outputs[activeTab]} download className="btn-icon" title="Download file">
            <Download size={18} />
          </a>
        </div>
      </div>

      <div style={{ padding: '2rem', maxHeight: '600px', overflowY: 'auto' }}>
        {loading ? (
          <div style={{ color: 'var(--text-muted)' }}>Loading preview...</div>
        ) : (
          <>
            {activeTab === 'markdown' && content && (
              <div className="markdown-body">
                <ReactMarkdown rehypePlugins={[rehypeHighlight]}>
                  {content}
                </ReactMarkdown>
              </div>
            )}
            
            {activeTab === 'json' && content && (
              <div style={{ fontFamily: 'monospace' }}>
                <JsonTreeView data={content} />
              </div>
            )}
            
            {activeTab === 'html' && content && (
              <div dangerouslySetInnerHTML={{ __html: content }} />
            )}
            
            {activeTab === 'pdf' && (
              <div style={{ color: 'var(--text-muted)' }}>
                PDF preview not available. Please download the file to view.
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
