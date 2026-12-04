# Quantum RAG Assistant

<div align="center">

![Quantum RAG Assistant](https://img.shields.io/badge/Quantum%20RAG-Assistant-blue?style=for-the-badge&logo=react)
![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38bdf8?style=for-the-badge&logo=tailwind-css)
![LangChain](https://img.shields.io/badge/LangChain-0.3-1C3C3C?style=for-the-badge&logo=langchain)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

**An AI-powered Retrieval Augmented Generation (RAG) application for intelligent document Q&A**

[Features](#-features) • [Architecture](#-architecture) • [Installation](#-installation) • [Usage](#-usage) • [Roadmap](#-roadmap) • [Contributing](#-contributing)

</div>

---

## 🚀 Features

### Core Functionality
- **📄 Multi-format Document Upload** - Support for PDF, Word (.docx), and Text (.txt) files
- **🔍 Intelligent Document Retrieval** - Vector-based semantic search using embeddings
- **💬 Context-Aware Chat Interface** - Ask questions and get answers grounded in your documents
- **📚 Source Attribution** - Every answer cites the specific document chunks used
- **📋 Document Management** - View, organize, and manage uploaded documents

### Technical Highlights
- **⚡ Next.js 15 with App Router** - Modern React framework with Server Components
- **🎨 Tailwind CSS** - Utility-first styling with dark mode support
- **🔗 LangChain Integration** - Modular RAG pipeline with chain composition
- **🧠 Multiple Embedding Providers** - OpenAI, OpenRouter, and extensible for more
- **🗄️ Vector Database Ready** - Pinecone, Chroma, and in-memory fallback
- **🔐 Auth-Ready Architecture** - Designed for future multi-user support
- **📦 Type-Safe** - Full TypeScript with strict mode

### Use Cases
- **📋 CV/Resume Analysis** - Upload resumes and ask about skills, experience, qualifications
- **🔬 Research Paper Q&A** - Query academic papers for methodology, results, conclusions
- **📖 Company Handbook Assistant** - Employee self-service for policies and procedures
- **📦 Product Documentation Assistant** - Customer support for technical documentation
- **⚖️ Legal Document Review** - Contract analysis and clause extraction
- **📊 Financial Report Analysis** - Extract insights from earnings reports and filings

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           QUANTUM RAG ASSISTANT                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────┐  │
│  │   Upload     │───▶│   Parsers    │───▶│  Chunking    │───▶│ Embeddings│  │
│  │  (PDF/DOCX/  │    │  (pdf-parse, │    │  (Recursive  │    │ (OpenAI/  │  │
│  │   TXT)       │    │   mammoth)   │    │   Character) │    │ OpenRouter)│  │
│  └──────────────┘    └──────────────┘    └──────────────┘    └────┬─────┘  │
│                                                                    │        │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐         │        │
│  │   Chat UI    │◀───│   RAG Chain  │◀───│  Vector Store │◀────────┘        │
│  │  (Streaming) │    │ (LangChain)  │    │ (Pinecone/    │                  │
│  └──────────────┘    └──────────────┘    │  Chroma/      │                  │
│                                          │  In-Memory)   │                  │
│                                          └──────────────┘                  │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Project Structure

```
quantum-rag-assistant/
├── public/                      # Static assets
├── src/
│   ├── app/                     # Next.js App Router pages
│   │   ├── api/                 # API routes
│   │   │   ├── upload/          # File upload endpoint
│   │   │   ├── chat/            # Chat completion endpoint
│   │   │   ├── documents/       # Document management
│   │   │   └── health/          # Health check
│   │   ├── upload/              # Upload page
│   │   ├── chat/                # Chat page
│   │   ├── layout.tsx           # Root layout
│   │   ├── page.tsx             # Landing page
│   │   └── globals.css          # Global styles
│   ├── components/              # React components
│   │   ├── ui/                  # Base UI components
│   │   ├── ChatInterface/       # Main chat component
│   │   ├── FileUploader/        # Drag & drop file upload
│   │   ├── DocumentList/        # Document listing & management
│   │   ├── MessageBubble/       # Individual message display
│   │   └── SourceCitation/      # Source attribution display
│   ├── lib/                     # Core library code
│   │   ├── rag/                 # RAG pipeline orchestration
│   │   ├── embeddings/          # Embedding providers
│   │   ├── vectorstore/         # Vector database adapters
│   │   ├── parsers/             # Document parsers
│   │   ├── chunking/            # Text chunking strategies
│   │   └── utils/               # Utility functions
│   ├── hooks/                   # Custom React hooks
│   │   ├── useChat.ts           # Chat state management
│   │   ├── useDocuments.ts      # Document state management
│   │   └── useUpload.ts         # Upload state management
│   ├── types/                   # TypeScript definitions
│   │   ├── document.ts          # Document types
│   │   ├── chat.ts              # Chat types
│   │   └── api.ts               # API response types
│   └── constants/               # Application constants
├── .env.example                 # Environment variables template
├── .gitignore                   # Git ignore rules
├── LICENSE                      # MIT License
├── next.config.ts               # Next.js configuration
├── package.json                 # Dependencies
├── postcss.config.js            # PostCSS configuration
├── tailwind.config.ts           # Tailwind CSS configuration
├── tsconfig.json                # TypeScript configuration
└── README.md                    # This file
```

---

## 🛠️ Installation

### Prerequisites
- **Node.js** 18.17 or later
- **npm** 9+ or **yarn** 1.22+ or **pnpm** 8+
- **Git** for version control

### Quick Start

```bash
# Clone the repository
git clone https://github.com/yourusername/quantum-rag-assistant.git
cd quantum-rag-assistant

# Install dependencies
npm install

# Copy environment template
cp .env.example .env.local

# Configure your API keys (see Configuration below)
# Edit .env.local with your credentials

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Configuration

Create a `.env.local` file with the following variables:

```env
# Required: Choose one embedding provider
OPENAI_API_KEY=sk-your-openai-key
# OR
OPENROUTER_API_KEY=sk-or-your-openrouter-key

# Optional: Vector Database (Pinecone)
PINECONE_API_KEY=your-pinecone-api-key
PINECONE_INDEX=quantum-rag
PINECONE_ENVIRONMENT=us-east-1

# Optional: Vector Database (Chroma)
CHROMA_URL=http://localhost:8000

# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_MAX_FILE_SIZE=10485760  # 10MB
NEXT_PUBLIC_ALLOWED_TYPES=application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain

# RAG Configuration
RAG_CHUNK_SIZE=1000
RAG_CHUNK_OVERLAP=200
RAG_TOP_K=4
RAG_TEMPERATURE=0.7
RAG_MODEL=gpt-4o-mini
```

### Embedding Providers

| Provider | Model | Dimensions | Cost |
|----------|-------|------------|------|
| **OpenAI** | text-embedding-3-small | 1536 | $0.02/1M tokens |
| **OpenAI** | text-embedding-3-large | 3072 | $0.13/1M tokens |
| **OpenRouter** | Various | Varies | Varies |

### Vector Databases

| Database | Setup | Best For |
|----------|-------|----------|
| **In-Memory** | None (default) | Development, small docs |
| **Pinecone** | Cloud account | Production, scale |
| **Chroma** | Local/Docker | Self-hosted, privacy |

---

## 📖 Usage

### 1. Upload Documents
Navigate to `/upload` or click "Upload Documents" from the homepage.
- Drag & drop or click to select files
- Supported: PDF (.pdf), Word (.docx), Text (.txt)
- Maximum file size: 10MB (configurable)
- Multiple files can be uploaded at once

### 2. Chat with Documents
Navigate to `/chat` to start asking questions.
- Type your question in natural language
- Answers are streamed in real-time
- Sources are displayed with each response
- Click sources to view the relevant document chunks

### 3. Manage Documents
View all uploaded documents at `/documents` or from the chat sidebar.
- See document metadata (name, type, size, chunks, upload date)
- Delete documents to free up space
- Re-process documents if needed

---

## 🗺️ Roadmap

### Phase 1: Core RAG (Current)
- [x] Next.js 15 project setup with TypeScript & Tailwind
- [x] Document upload (PDF, DOCX, TXT)
- [x] Document parsing & text extraction
- [x] Text chunking with overlap
- [x] Embedding generation (OpenAI/OpenRouter)
- [x] In-memory vector store
- [x] Basic RAG chain with LangChain
- [x] Chat interface with streaming
- [x] Source citation display
- [x] Document listing & management

### Phase 2: Production Ready
- [ ] Pinecone vector database integration
- [ ] Chroma vector database integration
- [ ] User authentication (NextAuth.js)
- [ ] Multi-user document isolation
- [ ] Rate limiting & API protection
- [ ] Comprehensive error handling
- [ ] Logging & monitoring
- [ ] Unit & integration tests
- [ ] CI/CD pipeline

### Phase 3: Advanced Features
- [ ] Document versioning
- [ ] Collaborative annotations
- [ ] Advanced search filters (date, type, tags)
- [ ] Export chat history (PDF, MD)
- [ ] Custom prompt templates
- [ ] Multi-language support
- [ ] OCR for scanned PDFs
- [ ] Table extraction from documents

### Phase 4: Enterprise
- [ ] Role-based access control (RBAC)
- [ ] Audit logging
- [ ] SSO integration (SAML, OIDC)
- [ ] On-premise deployment guides
- [ ] Kubernetes manifests
- [ ] Analytics dashboard
- [ ] Custom model fine-tuning
- [ ] API for third-party integrations

---

## 🔧 Development

### Available Scripts

```bash
# Development
npm run dev              # Start dev server with Turbopack
npm run dev:debug        # Start with Node.js inspector

# Building
npm run build            # Production build
npm run start            # Start production server

# Code Quality
npm run lint             # Run ESLint
npm run type-check       # TypeScript type checking
npm run format           # Format with Prettier

# Testing (when implemented)
npm run test             # Run tests
npm run test:watch       # Watch mode
npm run test:coverage    # Coverage report
```

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `OPENAI_API_KEY` | Yes* | - | OpenAI API key for embeddings/chat |
| `OPENROUTER_API_KEY` | Yes* | - | OpenRouter API key (alternative) |
| `PINECONE_API_KEY` | No | - | Pinecone API key |
| `PINECONE_INDEX` | No | `quantum-rag` | Pinecone index name |
| `CHROMA_URL` | No | - | ChromaDB HTTP endpoint |
| `RAG_CHUNK_SIZE` | No | `1000` | Text chunk size in characters |
| `RAG_CHUNK_OVERLAP` | No | `200` | Overlap between chunks |
| `RAG_TOP_K` | No | `4` | Number of chunks to retrieve |
| `RAG_TEMPERATURE` | No | `0.7` | LLM temperature |
| `RAG_MODEL` | No | `gpt-4o-mini` | Chat model to use |

*At least one embedding provider key is required.

### Adding New Embedding Providers

1. Create a new file in `src/lib/embeddings/providers/`
2. Implement the `EmbeddingProvider` interface
3. Register in `src/lib/embeddings/index.ts`

```typescript
// Example: Custom provider
import { EmbeddingProvider } from '../types';

export class CustomEmbeddingProvider implements EmbeddingProvider {
  async embed(texts: string[]): Promise<number[][]> {
    // Your implementation
  }
  
  async embedQuery(text: string): Promise<number[]> {
    // Your implementation
  }
}
```

### Adding New Vector Stores

1. Create a new file in `src/lib/vectorstore/providers/`
2. Implement the `VectorStore` interface
3. Register in `src/lib/vectorstore/index.ts`

---

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Workflow

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Run tests: `npm run test`
5. Run linting: `npm run lint`
6. Commit: `git commit -m 'Add amazing feature'`
7. Push: `git push origin feature/amazing-feature`
8. Open a Pull Request

### Code Style

- **TypeScript**: Strict mode enabled
- **ESLint**: Next.js recommended config
- **Prettier**: Enforced on commit
- **Naming**: PascalCase for components, camelCase for functions

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - The React framework for production
- [LangChain](https://langchain.com/) - Building applications with LLMs
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework
- [Lucide](https://lucide.dev/) - Beautiful & consistent icons
- [OpenAI](https://openai.com/) - Embedding & chat models
- [OpenRouter](https://openrouter.ai/) - Unified API for LLMs
- [Pinecone](https://www.pinecone.io/) - Vector database
- [Chroma](https://www.trychroma.com/) - Open-source embedding database

---

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/quantum-rag-assistant/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/quantum-rag-assistant/discussions)
- **Email**: support@quantum-rag.example.com

---

<div align="center">

**Built with ❤️ for the AI community**

[⬆ Back to Top](#quantum-rag-assistant)

</div>