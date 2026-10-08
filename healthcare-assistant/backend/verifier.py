import json

SYSTEM_PROMPT = """You are a strict medical fact-checker and medication-safety reviewer.
You receive an ANALYSIS, numbered SOURCES and the patient's safety data.
Check each medical claim in the analysis against the sources.
Statements that only restate the patient's own data or the image findings given in PATIENT SAFETY DATA do not need source support.
Reply ONLY with a JSON object with these keys:
"supported": true only if every medical claim is backed by the sources, otherwise false,
"unsupported_claims": list of short strings, the claims NOT backed by the sources (empty list if none),
"search_hint": a short search query that would find the missing evidence, or "" if none,
"safety_flags": list of concerns about the patient's allergies, current medications or possible drug interactions (empty list if none),
"confidence": "high", "medium" or "low" (how well the sources back the analysis)."""


def verify(client, model, analysis, sources, patient_text):
    source_text = "\n".join(
        f"[{i + 1}] {s['excerpt']}" for i, s in enumerate(sources)
    ) or "No sources available."

    user_content = (
        f"PATIENT SAFETY DATA\n{patient_text}\n\n"
        f"SOURCES\n{source_text}\n\n"
        f"ANALYSIS TO CHECK\n{json.dumps(analysis)}"
    )

    try:
        completion = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_content},
            ],
            response_format={"type": "json_object"},
            temperature=0,
        )
        r = json.loads(completion.choices[0].message.content)
    except Exception as e:
        print("Verifier error:", e)
        return {
            "supported": None,
            "unsupported_claims": [],
            "search_hint": "",
            "safety_flags": [],
            "confidence": "unknown",
        }

    supported = r.get("supported")
    if not isinstance(supported, bool):
        supported = None

    return {
        "supported": supported,
        "unsupported_claims": r.get("unsupported_claims", []),
        "search_hint": r.get("search_hint", ""),
        "safety_flags": r.get("safety_flags", []),
        "confidence": r.get("confidence", "unknown"),
    }