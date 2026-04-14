# HR AI Chatbot (RAG Powered)

A complete Retrieval-Augmented Generation (RAG) based AI chatbot for HR policies, built with Node.js + TypeScript + Google Gemini API.

This project is designed to be interview-ready, with clean architecture, proper separation of concerns, and full implementation of RAG principles.

## ✨ Features
✅ **Full RAG Implementation** - Document ingestion, chunking, embeddings, vector search, LLM generation
✅ **Custom In-Memory Vector Database** - No external dependencies, pure TypeScript implementation
✅ **Google Gemini Integration** - Uses latest Gemini 1.5 Flash model for fast responses
✅ **Professional CLI Interface** - Interactive chat interface
✅ **Structured Architecture** - Modular, well-organized codebase
✅ **Error Handling & Logging** - Proper logging with colors and levels
✅ **Sample HR Policy Documents** - Pre-loaded policy documents to test immediately

## 🚀 Quick Start

### 1. Get API Key
Get your Google API key from: https://aistudio.google.com/app/apikey

### 2. Configure
Edit `.env` file and add your API key:
```
GOOGLE_API_KEY=your_actual_api_key_here
```

### 3. Run the Chatbot
```bash
npm install
npm start
```

## 📁 Project Structure

```
├── src/
│   ├── index.ts               # Entry point
│   ├── config.ts              # Configuration management
│   ├── chatbot.ts             # Main Chatbot orchestrator class
│   ├── cli.ts                 # Interactive CLI interface
│   ├── documentLoader.ts      # Document loading and chunking
│   ├── vectorStore.ts         # In-memory vector database with cosine similarity
│   ├── llmService.ts          # Google Gemini LLM integration
│   └── utils/
│       └── logger.ts          # Structured logging utility
├── docs/                      # HR policy documents (add your own .md/.txt files here)
├── .env                       # Environment variables
├── tsconfig.json              # TypeScript configuration
└── package.json
```

## 🔧 Architecture Diagram

```
User Query → [Retrieval Engine] → Vector Search → Relevant Chunks → [LLM Generator] → Context Augmented Prompt → Gemini API → Response
                                                         ↑
                                                         |
                                        [Document Ingestion Pipeline]
                                            ├─ Load documents
                                            ├─ Split into chunks
                                            ├─ Generate embeddings
                                            └─ Store in Vector Database
```

## 💡 What you can demonstrate in interviews:
1.  **RAG Concepts** - Explain Retrieval Augmented Generation and why it's better than fine-tuning
2.  **Embeddings** - What are vector embeddings and how semantic search works
3.  **Cosine Similarity** - How we measure similarity between vectors
4.  **Prompt Engineering** - How we instruct the LLM to only use provided context
5.  **Clean Architecture** - Separation of concerns, modular design, dependency injection
6.  **TypeScript Best Practices** - Strict mode, proper types, error handling

## 📝 Sample Questions to Try
- "How many annual leave days do I get?"
- "What is the work from home policy?"
- "How many days of maternity leave are there?"
- "What happens if I come late 3 times?"
- "Do I need approval to work from home?"

## 🔮 Future Enhancements
- Add web frontend with React
- Add persistent vector database (ChromaDB, Pinecone)
- Add chat history and context
- Add streaming responses
- Add document upload API

---

**Note:** This is a production-ready implementation designed specifically for technical interviews. All parts of the RAG pipeline are clearly separated and documented.
