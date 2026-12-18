# CodeSentinel AI

A local AI-powered code review and repository analysis platform that combines large language models with traditional static analysis tools to identify potential bugs, security vulnerabilities and code quality issues.

## Overview

CodeSentinel AI provides developers with an interactive workspace for reviewing individual source code snippets and public GitHub repositories.

The platform uses a hybrid analysis approach, combining AI-based contextual code review with deterministic static analysis for Python. AI inference runs locally through Ollama, without requiring a paid cloud-based LLM API.

## Features

- AI-powered source code review
- Hybrid analysis using Qwen, Ruff and Bandit
- Public GitHub repository analysis
- Multi-language source code support
- Code quality scoring
- Security vulnerability detection
- Severity-based issue classification
- Monaco editor with issue highlighting
- Side-by-side and inline code comparison
- Repository-level analysis statistics
- Individual file reports
- Interactive data visualisation
- JSON, text and proposed source code exports
- Partial failure handling and analysis timeouts
- Local AI inference

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Code Editor | Monaco Editor |
| Data Visualisation | Recharts |
| Backend | Python, FastAPI |
| Validation | Pydantic |
| HTTP Client | Axios, HTTPX |
| AI Runtime | Ollama |
| AI Model | Qwen 2.5 Coder 7B |
| Static Analysis | Ruff |
| Security Analysis | Bandit |
| Repository Integration | GitHub REST API |
| Version Control | Git |

## System Architecture

```mermaid
flowchart TD
    User --> Frontend[React Frontend]
    Frontend --> Backend[FastAPI Backend]
    Backend --> Single[Single Code Review]
    Backend --> Repo[Repository Review]
    Repo --> GitHub[GitHub REST API]
    GitHub --> Engine[Hybrid Review Engine]
    Single --> Engine
    Engine --> AI[Ollama / Qwen]
    Engine --> Ruff[Ruff]
    Engine --> Bandit[Bandit]
    AI --> Results[Results Aggregation]
    Ruff --> Results
    Bandit --> Results
    Results --> Dashboard[Review Dashboard]
    Dashboard --> Export[Report Export]
```

## How It Works

1. The user submits source code or a public GitHub repository URL.
2. FastAPI validates the incoming request.
3. Repository files are retrieved through the GitHub REST API when repository review is selected.
4. The AI engine reviews source code for potential bugs, vulnerabilities and maintainability issues.
5. Python source code is additionally inspected using Ruff and Bandit.
6. Analysis results are aggregated into a structured response.
7. The frontend displays findings, quality scores, severity charts and proposed code changes.
8. Users can inspect and export individual code review results.

## Supported Languages

- Python
- JavaScript
- TypeScript
- Java
- C
- C++
- Go
- Rust

Ruff and Bandit static analysis are currently available for Python. Other supported languages use AI-based analysis.

## Project Structure

```text
CodeSentinel-AI/
├── backend/
│   ├── app/
│   │   ├── models/
│   │   ├── routers/
│   │   ├── services/
│   │   └── main.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── index.css
│   └── package.json
├── .gitignore
└── README.md
```

## Installation

### Prerequisites

- Python
- Node.js and npm
- Git
- Ollama
- Sufficient system memory to run the local AI model

### 1. Download the AI model

```bash
ollama pull qwen2.5-coder:7b
```

### 2. Configure the backend

```bash
cd backend

python3 -m venv .venv

source .venv/bin/activate

pip install -r requirements.txt
```

Configure the backend environment variables:

```env
OLLAMA_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen2.5-coder:7b
```

### 3. Configure the frontend

```bash
cd frontend

npm install
```

## Running the Application

Start each service in a separate terminal.

### Terminal 1 — Ollama

```bash
ollama serve
```

### Terminal 2 — Backend

```bash
cd backend
source .venv/bin/activate
uvicorn app.main:app --reload --port 8000
```

### Terminal 3 — Frontend

```bash
cd frontend
npm run dev
```

Open the application at:

http://localhost:5173

Interactive API documentation:

http://127.0.0.1:8000/docs

## Usage

### Single Code Review

1. Select a programming language.
2. Enter source code into the Monaco editor.
3. Run the analysis.
4. Inspect the quality score and detected findings.
5. Compare the original code with AI-proposed changes.
6. Export the analysis report if required.

### Repository Review

1. Open the Repositories tab.
2. Enter a public GitHub repository URL.
3. Select the maximum number of files to analyze.
4. Start repository inspection.
5. Review aggregate statistics and individual file reports.

## Limitations

- AI-generated findings may contain false positives or inaccurate suggestions.
- Proposed source code requires manual review and testing.
- Repository analysis is limited to selected eligible files.
- Repository quality scores represent successfully analyzed files, not necessarily the entire repository.
- Analysis duration depends on source code complexity and available hardware.
- GitHub API rate limits may affect repository fetching.
- The application currently targets a local development environment.

## Future Improvements

- Background analysis jobs
- Real-time repository analysis progress
- Analysis cancellation and retry controls
- Incremental repository scanning
- Analysis history and caching
- Additional language-specific static analysis tools
- CI/CD integration
- Pull request review integration
- Docker-based deployment

## Author

Vedant Singh

Developed as a software engineering portfolio project exploring local AI inference, automated code review, static analysis and full-stack application development.