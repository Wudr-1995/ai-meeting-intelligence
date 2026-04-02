import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'MeetingMind - AI Meeting Intelligence',
  description: 'Transform your meetings into structured, actionable outcomes with AI-powered analysis.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}