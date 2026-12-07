# Multimodal Agentic RAG-Based Healthcare Decision Support Assistant

A web application that helps a clinician review a patient case. It reads typed case details, uploaded documents and medical images, retrieves evidence from a trusted medical knowledge base, writes a cited analysis, and checks that analysis with a verification agent before showing it. The result is available in English, Hindi and Marathi and can be saved as a report.

> **Disclaimer:** This is an academic project. It is a decision support tool and not a medical diagnosis or prescription. Always have a qualified healthcare professional review the output. Only fictional patient data was used for testing.

## Features

- Case entry form: patient details, symptoms, medical history, a specific question and output language
- File upload: PDF, TXT, JPG and PNG, plus up to 3 medical images (max 20 MB)
- Text extraction: pypdf for text PDFs, Tesseract OCR for scanned pages and images (English, Hindi, Marathi)
- Image analysis with a vision model
- Retrieval-Augmented Generation (RAG): top 4 passages from a ChromaDB knowledge base
- Cited analysis and patient summary written by a language model
- Verification agent that checks each claim against the evidence and retries up to 2 times
- Translation of the result into Hindi or Marathi (citations, drug names and units unchanged)
- Results in three tabs: AI Analysis, Supporting Evidence, Patient Summary, with a verification box
- Report export: Save as PDF or text file
- Stateless design: no patient data is stored on the server

## How It Works

1. The clinician enters the case and uploads files in the React interface.
2. The FastAPI back end extracts text from files and describes images with the vision model.
3. The query is built (translated to English if needed) and the top 4 matching passages are retrieved from ChromaDB.
4. The language model writes an analysis using only those passages and cites them.
5. The verification agent checks every claim. If some are unsupported, it searches again and rewrites the draft (max 2 retries).
6. The result is translated if required and shown with the evidence and the verification result.

## Tech Stack

| Layer | Technology |
|---|---|
| Front end | React.js, Vite, Fetch API |
| Back end | Python, FastAPI, Uvicorn |
| Language model | `openai/gpt-oss-120b` via Groq API |
| Vision model | `qwen/qwen3.8-27b` via Groq API |
| Knowledge base | ChromaDB (`all-MiniLM-L6-v2` embeddings, 384 dimensions) |
| Document reading | pypdf, pypdfium2, Pillow |
| OCR | Tesseract with pytesseract (English, Hindi, Marathi) |
| Configuration | python-dotenv |

## Project Structure

```
healthcare-assistant/
├── backend/
│   ├── main.py            # FastAPI app and /analyse endpoint
│   ├── ingest.py          # Builds the ChromaDB knowledge base
│   ├── knowledge/         # Source documents (ICMR, MoHFW, AIIMS)
│   ├── requirements.txt
│   └── .env               # GROQ_API_KEY (not committed)
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   └── App.css
│   └── package.json
└── README.md
```

## Prerequisites

- Python 3.10 or higher
- Node.js 18 or higher
- [Tesseract OCR](https://github.com/tesseract-ocr/tesseract) with the `eng`, `hin` and `mar` language data installed
- A free [Groq API key](https://console.groq.com)

## Setup and Installation

### 1. Clone the repository

```bash
git clone https://github.com/akshay-ambulge/Final-Year-Project.git
cd Final-Year-Project/healthcare-assistant
```

### 2. Back end

```bash
cd backend
python -m venv venv
venv\Scripts\activate          

pip install fastapi uvicorn python-multipart groq chromadb pypdf pypdfium2 pytesseract pillow python-dotenv
```

Create a `.env` file inside `backend/`:

```
GROQ_API_KEY=your_api_key_here
```

Build the knowledge base (run once, and again whenever you add or change documents):

```bash
python ingest.py
```

Start the server:

```bash
python -m uvicorn main:app --reload
```

The API runs at `http://localhost:8000`.

### 3. Front end

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Usage

1. Start both servers (back end and front end).
2. Fill in the case details and, if needed, upload documents or images.
3. Choose the output language and click **Analyse**.
4. Read the AI analysis, check the supporting evidence and verification box, and review the patient summary.
5. Click **Save as PDF** or download the text report.

## API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Health check |
| POST | `/analyse` | Accepts case details and files (multipart form data), returns analysis, evidence, summary and verification result as JSON |

## Evaluation

The system was checked on one fictional sample case using simple percentage-based measures. These figures demonstrate the evaluation method and are not a clinical accuracy claim.

| Measure | Result |
|---|---|
| Retrieval precision | 5 of 6 passages relevant (83.3%) |
| Case-detail coverage | 3 of 3 details reflected (100%) |
| Groundedness | 6 of 12 statements fully supported (50%) |
| Functional tests | 7 of 7 passed |

Groundedness was lower because several recommended investigations were not present in the small knowledge base. This shows that answer quality depends on the knowledge base.

## Limitations

- Small knowledge base, so topics outside it are answered weakly
- The verification agent is itself a language model and can make mistakes
- The vision model is general-purpose and not clinically validated
- OCR is weak on handwriting
- Requires an internet connection for the Groq API
- No login, patient database or audit trail
- DOC and DOCX files are accepted by the upload control but their text is not extracted
- Tested only with fictional data and not used in a hospital

## Future Scope

- Connection to electronic health records
- Larger, clinically validated knowledge base
- Privacy and security hardening, with login and audit logs
- Drug-interaction database and medical imaging (DICOM) support
- Voice input and a fully localised interface

## Security Note

Never commit your `.env` file. Add this line to `.gitignore`:

```
.env
```

## Screenshots

![Case input](images/case-input.png)
![AI analysis](images/ai-analysis.png)
![Supporting evidence](images/evidence.png)


## Authors

- Akshay Ambulge
- Dipali Chaukhe

Guide: Prof. V. A. Chakkarwar
Department of Computer Science and Engineering

## License

Developed for academic purposes. All rights reserved by the author.