import json
import os
from typing import List

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from groq import Groq
from verifier import verify

from documents import extract_text
from rag import retrieve
from translator import english_query, translate_result
from vision import analyse_image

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
You are given patient data, text from uploaded documents, and numbered MEDICAL SOURCES retrieved from a knowledge base.
Rules:
- The clinician's input may be in English, Hindi or Marathi. Always write your reply in English.
- Base medical statements on the numbered sources and cite them like [1] or [2].
- If the sources do not cover something, say so clearly instead of guessing.
- Always mention allergies and current medications if they are relevant.
Reply ONLY with a JSON object with these keys:
"summary": a short paragraph summarising the findings,
"observations": a list of 3 to 5 short key observations (with citations where possible),
"answer": a direct answer to the clinician's question, or an empty string if no question was asked."""

MAX_RETRIES = 2


def generate_analysis(p, symptoms, h, question, docs, sources, feedback=""):
    content = build_prompt(p, symptoms, h, question, docs, sources)
    if feedback:
        content += (
            "\n\nREVIEWER FEEDBACK ON YOUR PREVIOUS DRAFT\n"
            f"These claims were not supported by the sources: {feedback}\n"
            "Rewrite the analysis. Remove or soften unsupported claims, "
            "or clearly state that the sources do not cover them."
        )
    completion = client.chat.completions.create(
        model=MODEL,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": content},
        ],
        response_format={"type": "json_object"},
        temperature=0.3,
    )
    return json.loads(completion.choices[0].message.content)


def merge_sources(old, new, limit=6):
    seen = {s["excerpt"] for s in old}
    for s in new:
        if s["excerpt"] not in seen:
            old.append(s)
            seen.add(s["excerpt"])
    return old[:limit]


def build_prompt(patient, symptoms, history, question, docs, sources):
    doc_text = ""
    for name, text in docs:
        doc_text += f"\n--- {name} ---\n"
        doc_text += text if text else "(No readable text found.)"
        doc_text += "\n"

    source_text = "\n".join(
        f"[{i + 1}] ({s['title']}) {s['excerpt']}" for i, s in enumerate(sources)
    )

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

UPLOADED DOCUMENTS
{doc_text or 'None'}

MEDICAL SOURCES
{source_text or 'No sources found in the knowledge base.'}

CLINICIAN'S QUESTION
{question or 'No specific question.'}"""


@app.get("/")
def home():
    return {"message": "Backend is running"}


@app.post("/analyse")
@app.post("/analyse")
async def analyse(
    patient: str = Form(...),
    symptoms: str = Form(...),
    history: str = Form(...),
    question: str = Form(""),
    language: str = Form("English"),
    files: List[UploadFile] = File(default=[]),
    images: List[UploadFile] = File(default=[]),
):
    p = json.loads(patient)
    h = json.loads(history)

    # 1. Documents (PDF, text, OCR)
    docs = []
    for f in files:
        data = await f.read()
        docs.append((f.filename, extract_text(f.filename, data)))

    # 2. Medical images (vision model)
    image_findings = []
    for img in images[:3]:
        data = await img.read()
        text = analyse_image(client, img.filename, data, f"{symptoms}. {question}")
        image_findings.append((img.filename, text))

    prompt_docs = docs + [
        (f"{name} (medical image analysis)", text) for name, text in image_findings
    ]

    # 3. RAG retrieval
    query = english_query(
        client, MODEL, f"{symptoms}. {h.get('diseases', '')}. {question}"
    )
    sources = retrieve(query, k=4)

    # 4. Safety data for the verifier
    patient_text = (
        f"Allergies: {h.get('allergies') or 'None stated'}\n"
        f"Current medications: {h.get('medications') or 'None stated'}\n"
        f"Previous diseases: {h.get('diseases') or 'None stated'}"
    )
    for name, text in image_findings:
        patient_text += f"\nImage finding ({name}): {text[:500]}"

    # 5. Generate, verify, retry
    feedback = ""
    attempts = 0
    try:
        while True:
            ai = generate_analysis(
                p, symptoms, h, question, prompt_docs, sources, feedback
            )
            check = verify(client, MODEL, ai, sources, patient_text)
            attempts += 1
            print(f"Verification attempt {attempts}: supported = {check['supported']}")

            if check["supported"] is not False or attempts > MAX_RETRIES or not sources:
                break

            extra_query = check["search_hint"] or " ".join(check["unsupported_claims"])[:200]
            sources = merge_sources(sources, retrieve(extra_query, k=4))
            feedback = "; ".join(check["unsupported_claims"])
    except Exception as e:
        print("AI error:", e)
        raise HTTPException(status_code=500, detail="AI request failed")

    # 6. Translate the final result
    final = translate_result(
        client,
        MODEL,
        {
            "summary": ai.get("summary", ""),
            "observations": ai.get("observations", []),
            "answer": ai.get("answer", ""),
            "unsupported_claims": check["unsupported_claims"],
            "safety_flags": check["safety_flags"],
        },
        language,
    )

    # 7. Evidence list: medical sources, documents, images
    evidence = [
        {
            "title": s["title"],
            "source": s["source"],
            "type": "Medical source",
            "excerpt": s["excerpt"],
        }
        for s in sources
    ]

    for name, text in docs:
        if text:
            excerpt = text[:300].replace("\n", " ") + ("..." if len(text) > 300 else "")
        else:
            excerpt = "No readable text could be extracted from this file."
        evidence.append({
            "title": name,
            "source": "Uploaded by clinician",
            "type": "Patient document",
            "excerpt": excerpt,
        })

    for name, text in image_findings:
        evidence.append({
            "title": name,
            "source": "Described by a vision AI model",
            "type": "Medical image",
            "excerpt": text,
        })

    return {
        "summary": final["summary"],
        "observations": final["observations"],
        "question": question,
        "answer": final["answer"],
        "evidence": evidence,
        "image_findings": [{"name": n, "findings": t} for n, t in image_findings],
        "verification": {
            "supported": check["supported"],
            "unsupported_claims": final["unsupported_claims"],
            "safety_flags": final["safety_flags"],
            "confidence": check["confidence"],
            "retries": attempts - 1,
        },
    }