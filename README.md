# Interview Prep Coach

An AI-powered interview preparation tool that generates personalised interview questions from your resume and job description, then evaluates your answers using a rubric-based scoring system.

Built with React, Flask, LangChain, ChromaDB, and Llama 3.2 via Ollama.

## Features

- Upload resume and job description as PDFs
- Semantic chunking and embedding using all-mpnet-base-v2
- Contextual question generation using RAG (Retrieval Augmented Generation)
- Local LLM inference via Ollama — no API keys, no data leaves your machine
- Rubric-based answer evaluation across 4 criteria: Relevance, Depth, Clarity, Examples
- Scored scorecard with per-criterion feedback and overall summary

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS, Zustand |
| Backend | Flask, Flask-CORS |
| Embeddings | HuggingFace all-mpnet-base-v2 via LangChain |
| Vector Store | ChromaDB (local, persistent) |
| LLM | Llama 3.2 via Ollama (runs locally) |
| PDF Parsing | PyMuPDF |
| Session Store | SQLite |
| Orchestration | LangChain LCEL |

## Architecture

React Frontend (Vite, port 5173)
        HTTP requests
Flask Backend (port 8000)
    PDF Parser (PyMuPDF)
    Embedder (HuggingFace + ChromaDB)
    Question Generator (LangChain LCEL + Llama 3.2)
    Evaluator (Rubric-based, LangChain LCEL + Llama 3.2)

## Prerequisites

- Python 3.10+
- Node.js 18+
- Ollama installed and running (https://ollama.com/download)

## Setup

1. Clone the repository

git clone https://github.com/yourusername/interview-prep-coach.git
cd interview-prep-coach

2. Backend setup

cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

3. Pull the LLM model

ollama pull llama3.2

4. Frontend setup

cd frontend
npm install

5. Create frontend/.env

VITE_API_BASE_URL=http://localhost:8000/api

## Running the app

Terminal 1 - Backend:
cd backend
source .venv/bin/activate
python app.py

Terminal 2 - Frontend:
cd frontend
npm run dev

Open http://localhost:5173

## How it works

1. Upload — PDFs are parsed, chunked into 500-character overlapping segments, embedded using all-mpnet-base-v2, and stored in two ChromaDB collections (resume and JD).

2. Question Generation — Relevant chunks are retrieved from ChromaDB and fed to Llama 3.2 via a LangChain LCEL chain, which generates 5 personalised interview questions.

3. Interview — You answer each question one at a time. Answers are stored in Zustand global state.

4. Evaluation — All 5 question-answer pairs are sent to Flask. Each answer is scored by Llama 3.2 against a rubric (Relevance, Depth, Clarity, Examples, scored 1-5) with retry logic for reliability.

5. Scorecard — Results show per-criterion score bars, feedback, and an overall score out of 100.

## Known Limitations

- Evaluation uses a local LLM so scoring may vary slightly across runs
- No user authentication — session is tied to browser localStorage
- First run downloads the embedding model (~420MB) and Llama 3.2 (~2GB)
- Scanned image-only PDFs are not supported

## Future Improvements

- JWT-based authentication
- Persistent user history across sessions
- Export scorecard as PDF
- Unit tests for backend services
- Support for cloud LLM providers as an option
