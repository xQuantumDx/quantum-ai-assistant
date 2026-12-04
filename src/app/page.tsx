/**
 * Landing page for Quantum RAG Assistant
 */

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles, FileText, Brain, Shield, Zap, ChevronRight, Github, Twitter, Mail } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

const features = [
  {
    icon: Sparkles,
    title: 'Multi-Format Support',
    description: 'Upload PDF, Word (.docx), and Text (.txt) documents with automatic text extraction and processing.',
  },
  {
    icon: Brain,
    title: 'Semantic Search',
    description: 'Vector-based retrieval finds the most relevant document chunks for your questions using embeddings.',
  },
  {
    icon: Shield,
    title: 'Grounded Answers',
    description: 'Every response cites its sources. Answers are generated only from your uploaded documents.',
  },
  {
    icon: Zap,
    title: 'Real-time Streaming',
    description: 'Watch answers appear in real-time with token-by-token streaming for a responsive experience.',
  },
  {
    icon: FileText,
    title: 'Source Attribution',
    description: 'View exact document excerpts used for each answer with relevance scores and metadata.',
  },
  {
    icon: Shield,
    title: 'Privacy-First',
    description: 'Your documents stay in your control. Choose local or cloud vector storage options.',
  },
];

const useCases = [
  {
    title: 'CV Analysis',
    description: 'Upload resumes and ask about skills, experience, qualifications, and career history.',
    icon: '📋',
  },
  {
    title: 'Research Paper Q&A',
    description: 'Query academic papers for methodology, results, conclusions, and citations.',
    icon: '🔬',
  },
  {
    title: 'Company Handbook',
    description: 'Employee self-service for policies, procedures, benefits, and compliance questions.',
    icon: '📖',
  },
  {
    title: 'Product Documentation',
    description: 'Customer support assistant for technical docs, API references, and troubleshooting.',
    icon: '📦',
  },
  {
    title: 'Legal Document Review',
    description: 'Contract analysis, clause extraction, and compliance checking for legal teams.',
    icon: '⚖️',
  },
  {
    title: 'Financial Reports',
    description: 'Extract insights from earnings reports, SEC filings, and financial statements.',
    icon: '📊',
  },
];

const techStack = [
  { name: 'Next.js 15', category: 'Framework' },
  { name: 'TypeScript', category: 'Language' },
  { name: 'Tailwind CSS', category: 'Styling' },
  { name: 'LangChain', category: 'RAG Pipeline' },
  { name: 'OpenAI / OpenRouter', category: 'LLM & Embeddings' },
  { name: 'Pinecone / Chroma', category: 'Vector DB' },
  { name: 'pdf-parse / mammoth', category: 'Document Parsing' },
  { name: 'Lucide React', category: 'Icons' },
];

export default function HomePage() {
  const [scrolled, setScrolled] = useState(false);

  return (
    <div className="min-h-screen bg-white dark:bg-dark-950">
      {/* Navigation */}
      <header className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        scrolled 
          ? 'bg-white/80 dark:bg-dark-950/80 backdrop-blur-md border-b border-dark-200 dark:border-dark-800' 
          : 'bg-transparent'
      )}>
        <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <span className="font-bold text-xl text-dark-900 dark:text-dark-100">Quantum RAG</span>
            </div>
            
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm font-medium text-dark-600 dark:text-dark-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Features</a>
              <a href="#use-cases" className="text-sm font-medium text-dark-600 dark:text-dark-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Use Cases</a>
              <a href="#tech-stack" className="text-sm font-medium text-dark-600 dark:text-dark-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">Tech Stack</a>
            </div>
            
            <div className="flex items-center gap-3">
              <Link href="/upload">
                <Button variant="ghost" size="sm">Upload Documents</Button>
              </Link>
              <Link href="/chat">
                <Button size="sm">Start Chatting</Button>
              </Link>
            </div>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-3xl mx-auto">
            <Badge variant="secondary" className="mb-6 animate-fade-in">
              <Sparkles className="h-3 w-3 mr-1" />
              Next.js 15 • TypeScript • LangChain • Tailwind CSS
            </Badge>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-dark-900 dark:text-dark-100 mb-6 animate-slide-up">
              AI-Powered{' '}
              <span className="text-primary-600 dark:text-primary-400">Document Q&A</span>
              {' '}for Everyone
            </h1>
            
            <p className="text-lg sm:text-xl text-dark-600 dark:text-dark-400 mb-8 animate-slide-up" style={{ animationDelay: '100ms' }}>
              Upload your documents, ask questions, and get instant answers grounded in your content.
              No hallucinations, just accurate responses with source citations.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '200ms' }}>
              <Link href="/upload">
                <Button size="lg" className="w-full sm:w-auto gap-2">
                  <Sparkles className="h-5 w-5" />
                  Try It Now
                </Button>
              </Link>
              <Link href="#features">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  Learn More
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </Link>
            </div>
            
            <div className="mt-12 flex items-center justify-center gap-8 text-sm text-dark-500 dark:text-dark-400 animate-fade-in" style={{ animationDelay: '300ms' }}>
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                <span>Privacy-first</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4" />
                <span>Real-time streaming</span>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                <span>Source citations</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-dark-50 dark:bg-dark-900">
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-dark-900 dark:text-dark-100 mb-4">
              Built for Intelligent Document Analysis
            </h2>
            <p className="text-lg text-dark-600 dark:text-dark-400">
              Powerful features that make document Q&A accurate, fast, and reliable.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card key={feature.title} className="group hover:shadow-lg transition-shadow animate-slide-up" style={{ animationDelay: `${index * 100}ms` }}>
                <div className="p-6">
                  <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <feature.icon className="h-6 w-6 text-primary-600 dark:text-primary-400" />
                  </div>
                  <h3 className="text-xl font-bold text-dark-900 dark:text-dark-100 mb-2">{feature.title}</h3>
                  <p className="text-dark-600 dark:text-dark-400">{feature.description}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases Section */}
      <section id="use-cases" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-dark-900 dark:text-dark-100 mb-4">
              Perfect for Every Use Case
            </h2>
            <p className="text-lg text-dark-600 dark:text-dark-400">
              From HR to legal, research to customer support - Quantum RAG adapts to your needs.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {useCases.map((useCase, index) => (
              <Card key={useCase.title} className="group hover:shadow-xl transition-all duration-300 animate-slide-up" style={{ animationDelay: `${index * 100}ms` }}>
                <div className="p-6">
                  <div className="text-4xl mb-4">{useCase.icon}</div>
                  <h3 className="text-xl font-bold text-dark-900 dark:text-dark-100 mb-2">{useCase.title}</h3>
                  <p className="text-dark-600 dark:text-dark-400 mb-4">{useCase.description}</p>
                  <Link href="/upload" className="text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1">
                    Try this use case
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack Section */}
      <section id="tech-stack" className="py-20 px-4 sm:px-6 lg:px-8 bg-dark-50 dark:bg-dark-900">
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-dark-900 dark:text-dark-100 mb-4">
              Modern Technology Stack
            </h2>
            <p className="text-lg text-dark-600 dark:text-dark-400">
              Built with the best tools for performance, developer experience, and scalability.
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {techStack.map((tech, index) => (
              <Card key={tech.name} className="group hover:border-primary-500 transition-colors animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
                <div className="p-4 text-center">
                  <h3 className="font-bold text-dark-900 dark:text-dark-100">{tech.name}</h3>
                  <p className="text-sm text-dark-500 dark:text-dark-400 mt-1">{tech.category}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="relative rounded-2xl bg-gradient-to-r from-primary-600 to-primary-800 p-12 sm:p-16">
            <div className="relative z-10">
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                Ready to Transform Your Document Workflow?
              </h2>
              <p className="text-lg text-primary-100 mb-8 max-w-xl mx-auto">
                Start uploading documents and chatting with your data in minutes. No setup required.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/upload">
                  <Button size="lg" className="w-full sm:w-auto bg-white text-primary-600 hover:bg-primary-50 gap-2">
                    <Sparkles className="h-5 w-5" />
                    Get Started Free
                  </Button>
                </Link>
                <a 
                  href="https://github.com/yourusername/quantum-rag-assistant" 
                  target="_blank" 
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" size="lg" className="w-full sm:w-auto border-white text-white hover:bg-white/10 gap-2">
                    <Github className="h-5 w-5" />
                    View on GitHub
                  </Button>
                </a>
              </div>
            </div>
            <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-dark-50 dark:bg-dark-900 border-t border-dark-200 dark:border-dark-800 py-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
                  <Sparkles className="h-5 w-5 text-white" />
                </div>
                <span className="font-bold text-xl text-dark-900 dark:text-dark-100">Quantum RAG</span>
              </div>
              <p className="text-dark-600 dark:text-dark-400 text-sm mb-4">
                AI-powered Retrieval Augmented Generation for intelligent document Q&A.
              </p>
              <div className="flex gap-4">
                <a href="https://github.com/yourusername/quantum-rag-assistant" target="_blank" rel="noopener noreferrer" className="text-dark-400 hover:text-primary-600 transition-colors">
                  <Github className="h-5 w-5" />
                </a>
                <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-dark-400 hover:text-primary-600 transition-colors">
                  <Twitter className="h-5 w-5" />
                </a>
                <a href="mailto:support@quantum-rag.example.com" className="text-dark-400 hover:text-primary-600 transition-colors">
                  <Mail className="h-5 w-5" />
                </a>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold text-dark-900 dark:text-dark-100 mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-dark-600 dark:text-dark-400">
                <li><a href="/upload" className="hover:text-primary-600 transition-colors">Upload Documents</a></li>
                <li><a href="/chat" className="hover:text-primary-600 transition-colors">Chat Interface</a></li>
                <li><a href="#features" className="hover:text-primary-600 transition-colors">Features</a></li>
                <li><a href="#use-cases" className="hover:text-primary-600 transition-colors">Use Cases</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-dark-900 dark:text-dark-100 mb-4">Resources</h4>
              <ul className="space-y-2 text-sm text-dark-600 dark:text-dark-400">
                <li><a href="#" className="hover:text-primary-600 transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-primary-600 transition-colors">API Reference</a></li>
                <li><a href="#" className="hover:text-primary-600 transition-colors">Examples</a></li>
                <li><a href="#" className="hover:text-primary-600 transition-colors">Blog</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-dark-900 dark:text-dark-100 mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-dark-600 dark:text-dark-400">
                <li><a href="#" className="hover:text-primary-600 transition-colors">About</a></li>
                <li><a href="#" className="hover:text-primary-600 transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-primary-600 transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-primary-600 transition-colors">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          
          <div className="pt-8 border-t border-dark-200 dark:border-dark-800">
            <p className="text-center text-sm text-dark-500 dark:text-dark-400">
              © 2024 Quantum RAG Assistant. Built with Next.js 15, TypeScript, and Tailwind CSS.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}