import os

import chromadb

BASE = os.path.dirname(os.path.abspath(__file__))
client = chromadb.PersistentClient(path=os.path.join(BASE, "chroma_db"))
collection = client.get_or_create_collection("medical_knowledge")


def retrieve(query: str, k: int = 4):
    count = collection.count()
    if count == 0:
        return []

    res = collection.query(query_texts=[query], n_results=min(k, count))
    results = []
    for doc, meta, dist in zip(
        res["documents"][0], res["metadatas"][0], res["distances"][0]
    ):
        results.append({
            "title": meta["title"],
            "source": meta["source"],
            "excerpt": doc,
            "distance": dist,
        })
    return results