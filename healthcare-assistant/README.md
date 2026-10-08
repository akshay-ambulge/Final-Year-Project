# Multimodal Agentic RAG Healthcare Decision Support Assistant

Decision-support prototype for healthcare professionals. Fictional data only.

## Requirements
- Node.js, Python 3.10+, Tesseract OCR (with Hindi and Marathi data)
- Free Groq API key (console.groq.com)

## Setup
### Backend
    cd backend
    python -m venv venv
    venv\Scripts\activate
    pip install -r requirements.txt
    (create backend/.env with: GROQ_API_KEY=your_key)
    python ingest.py
    uvicorn main:app --reload

### Frontend
    npm install
    npm run dev

Open http://localhost:5173