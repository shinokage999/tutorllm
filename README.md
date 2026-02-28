# TutorLLM

A local RAG-powered app that lets you chat with your own documents (PDF/text). Upload your study material and ask questions — everything runs locally via Ollama, no API keys or cloud services required.

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React + Vite |
| Backend | FastAPI |
| Embeddings & LLM | Ollama |
| Vector Store | FAISS (in-memory) |
| RAG Pipeline | LangChain |

---

## Features

- 📄 **Document Ingestion** — Upload PDF or text files to build a knowledge base
- 🔍 **RAG-based Q&A** — Answers are grounded in your uploaded documents
- 🧠 **Local LLM via Ollama** — Fully offline, no OpenAI or external APIs needed
- ⚡ **In-memory FAISS** — Fast vector search with no disk I/O or file permission issues
- 🖥️ **React Frontend** — Clean UI for uploading docs and chatting

---

## Project Structure

```
tutorllm/
├── app/
│   ├── backend/
│   │   ├── api/          # FastAPI routes
│   │   ├── core/         # Config / settings
│   │   ├── vectorstore/  # FAISS in-memory store
│   │   └── main.py
│   └── frontend/         # React + Vite app
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites

- [Python 3.10+](https://www.python.org/)
- [Node.js 18+](https://nodejs.org/)
- [Ollama](https://ollama.com/) installed and running locally

### 1. Clone the repo

```bash
git clone https://github.com/yourusername/tutorllm.git
cd tutorllm
```

### 2. Backend setup

```bash
cd app/backend
python -m venv .venv
.venv\Scripts\activate       # Windows
# source .venv/bin/activate  # macOS/Linux

pip install -r requirements.txt
python main.py
```

Backend runs at `http://localhost:8000`

### 3. Pull your Ollama model

```bash
ollama pull llama3       # or whichever model you use
```

### 4. Frontend setup

```bash
cd app/frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`

---

## Environment Variables

Create a `.env` file in `app/backend/` based on `.env.example`:

```env
APP_NAME=TutorLLM
DEBUG=True
EMBEDDING_MODEL=nomic-embed-text
LLM_MODEL=llama3
```

---

## How It Works

1. You upload a PDF or text file via the React frontend
2. The backend chunks and embeds the document using Ollama embeddings
3. Embeddings are stored in an in-memory FAISS index
4. When you ask a question, relevant chunks are retrieved and passed to the local LLM as context
5. The LLM generates an answer grounded in your document

---

## License

MIT
