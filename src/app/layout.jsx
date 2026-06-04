import './globals.css';
import SystemStatus from '@/components/SystemStatus';

export const metadata = {
  title: 'OpenDataLoader PDF Converter',
  description: 'Fast, local PDF to Markdown/JSON converter using @opendataloader/pdf',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header style={{ 
          padding: '1.5rem 2rem', 
          borderBottom: '1px solid var(--border-color)',
          background: 'var(--surface-color)',
          position: 'sticky',
          top: 0,
          zIndex: 10,
          backdropFilter: 'blur(10px)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h1 style={{ 
              fontSize: '1.5rem', 
              background: 'linear-gradient(to right, #4361ee, #4cc9f0)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              display: 'inline-block'
            }}>
              OpenDataLoader PDF
            </h1>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Local Converter</div>
          </div>
          
          <SystemStatus />
        </header>

        <main className="container">
          {children}
        </main>
      </body>
    </html>
  );
}
