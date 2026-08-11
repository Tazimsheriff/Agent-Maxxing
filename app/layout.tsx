import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Carnivore - Autonomous Conversational BI Agent & Visualization',
  description: 'Conversational AI system connecting natural language queries to database operations with automated data charts and Mermaid diagrams.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased bg-slate-950 text-slate-100 min-h-screen">
        {children}
      </body>
    </html>
  );
}
