/**
 * Root layout for Quantum RAG Assistant
 */

import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: {
    default: 'Quantum RAG Assistant',
    template: '%s | Quantum RAG Assistant',
  },
  description: 'AI-powered Retrieval Augmented Generation for intelligent document Q&A',
  keywords: ['RAG', 'AI', 'document Q&A', 'LLM', 'vector search', 'embeddings'],
  authors: [{ name: 'Quantum RAG Team' }],
  creator: 'Quantum RAG Assistant',
  publisher: 'Quantum RAG Assistant',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://quantum-rag-assistant.vercel.app',
    title: 'Quantum RAG Assistant',
    description: 'AI-powered Retrieval Augmented Generation for intelligent document Q&A',
    siteName: 'Quantum RAG Assistant',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Quantum RAG Assistant',
    description: 'AI-powered Retrieval Augmented Generation for intelligent document Q&A',
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f172a' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://api.openai.com" />
        <link rel="preconnect" href="https://openrouter.ai" />
        <link rel="preconnect" href="https://api.pinecone.io" />
      </head>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}