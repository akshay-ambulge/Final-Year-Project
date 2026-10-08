import json
import os
from typing import List

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from groq import Groq

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))
MODEL = "openai/gpt-oss-120b"

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

SYSTEM_PROMPT = """You are a clinical decision-support assistant for healthcare professionals.
You do not diagnose. You suggest possibilities and recommend further evaluation.
Reply ONLY with a JSON object with these keys:
"summary": a short paragraph summarising the findings,
"observations": a list of 3 to 5 short key observations,
"answer": a direct answer to the clinician's question, or an empty string if no question was asked.
Always mention allergies and current medications if they are relevant."""


def build_prompt(patient, symptoms, history, question, file_names):
    return f"""PATIENT
Name: {patient.get('name') or 'Not provided'}
Age: {patient.get('age') or 'Not provided'}
Sex: {patient.get('sex') or 'Not provided'}
Basic information: {patient.get('notes') or 'Not provided'}

SYMPTOMS
{symptoms}

MEDICAL HISTORY
Previous diseases: {history.get('diseases') or 'Not provided'}
Allergies: {history.get('allergies') or 'Not provided'}
Current medications: {history.get('medications') or 'Not provided'}
Other: {history.get('other') or 'Not provided'}

UPLOADED DOCUMENTS (names only): {', '.join(file_names) or 'None'}

CLINICIAN'S QUESTION
{question or 'No specific question.'}"""


@app.get("/")
def home():
    return {"message": "Backend is running"}


@app.post("/analyse")
async def analyse(
    patient: str = Form(...),
    symptoms: str = Form(...),
    history: str = Form(...),
    question: str = Form(""),
    files: List[UploadFile] = File(default=[]),
):
    p = json.loads(patient)
    h = json.loads(history)
    file_names = [f.filename for f in files]

    try:
        completion = client.chat.completions.create(
            model=MODEL,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": build_prompt(p, symptoms, h, question, file_names)},
            ],
            response_format={"type": "json_object"},
            temperature=0.3,
        )
        ai = json.loads(completion.choices[0].message.content)
    except Exception as e:
        print("AI error:", e)
        raise HTTPException(status_code=500, detail="AI request failed")

    return {
        "summary": ai.get("summary", ""),
        "observations": ai.get("observations", []),
        "question": question,
        "answer": ai.get("answer", ""),
        # Real sources come in Phase D (RAG). For now only the uploaded files are listed.
        "evidence": [
            {
                "title": name,
                "source": "Uploaded by clinician",
                "type": "Patient document",
                "excerpt": "Document content is not read yet. This comes in the next phase.",
            }
            for name in file_names
        ],
    }