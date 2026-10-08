import json
from typing import List

from fastapi import FastAPI, File, Form, UploadFile
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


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
    name = p.get("name") or "the patient"

    # Fake response for now. The AI will replace this later.
    return {
        "summary": f"[From backend] Based on the information for {name}, "
                   f"the symptoms ({symptoms}) need clinical correlation.",
        "observations": [
            "This response is coming from the Python backend.",
            f"{len(files)} document(s) received by the server.",
            "The AI model is not connected yet.",
        ],
        "question": question,
        "answer": "Sample answer from backend." if question else "",
        "evidence": [
            {
                "title": "Sample medical source",
                "source": "Placeholder",
                "type": "Medical source",
                "excerpt": "Real retrieved text will appear here later.",
            }
        ]
        + [
            {
                "title": f.filename,
                "source": "Uploaded by clinician",
                "type": "Patient document",
                "excerpt": "Content will be extracted later.",
            }
            for f in files
        ],
    }