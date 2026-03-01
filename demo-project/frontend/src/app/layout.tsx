import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Task Manager',
  description: 'Full-stack task management demo',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <header style={{
          borderBottom: '1px solid var(--color-border)',
          background: 'var(--color-surface)',
        }}>
          <div className="container" style={{ padding: '0.75rem 1rem' }}>
            <a href="/" style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--color-text)' }}>
              📋 Task Manager
            </a>
          </div>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
