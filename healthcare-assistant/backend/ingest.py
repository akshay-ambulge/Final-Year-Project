import os

import chromadb
from pypdf import PdfReader

BASE = os.path.dirname(os.path.abspath(__file__))
KB_DIR = os.path.join(BASE, "knowledge")
DB_DIR = os.path.join(BASE, "chroma_db")

client = chromadb.PersistentClient(path=DB_DIR)
try:
    client.delete_collection("medical_knowledge")  
except Exception:
    pass
collection = client.create_collection("medical_knowledge")


def chunk_text(text, size=800, overlap=100):
    text = " ".join(text.split())
    chunks, start = [], 0
    while start < len(text):
        chunks.append(text[start:start + size])
        start += size - overlap
    return chunks


def read_file(path):
    if path.lower().endswith(".pdf"):
        reader = PdfReader(path)
        return "\n".join((p.extract_text() or "") for p in reader.pages)
    with open(path, encoding="utf-8", errors="ignore") as f:
        return f.read()


total = 0
for fname in sorted(os.listdir(KB_DIR)):
    if not fname.lower().endswith((".txt", ".pdf")):
        continue

    raw = read_file(os.path.join(KB_DIR, fname))
    source = "Local knowledge base"
    first, _, rest = raw.partition("\n")
    if first.strip().upper().startswith("SOURCE:"):
        source = first.split(":", 1)[1].strip()
        raw = rest

    chunks = chunk_text(raw)
    if not chunks:
        continue

    title = os.path.splitext(fname)[0]
    collection.add(
        ids=[f"{fname}-{i}" for i in range(len(chunks))],
        documents=chunks,
        metadatas=[{"title": title, "source": source}] * len(chunks),
    )
    total += len(chunks)
    print(f"{fname}: {len(chunks)} chunks")

print(f"Done. {total} chunks stored.")