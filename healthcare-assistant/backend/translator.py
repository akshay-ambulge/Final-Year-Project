import json


def english_query(client, model, text):
    """Translate the search text to English if it contains Hindi/Marathi."""
    if text.isascii():
        return text
    try:
        completion = client.chat.completions.create(
            model=model,
            messages=[
                {
                    "role": "system",
                    "content": "Translate the clinical text to English. "
                               "Reply with the English text only.",
                },
                {"role": "user", "content": text},
            ],
            temperature=0,
        )
        return completion.choices[0].message.content.strip()
    except Exception as e:
        print("Query translation error:", e)
        return text


def translate_result(client, model, payload, language):
    """Translate the final result into the chosen language."""
    if language == "English":
        return payload

    system = (
        f"You are a professional medical translator. Translate all text values "
        f"of the JSON object into {language}.\n"
        "Rules: keep exactly the same keys and structure. Keep citation markers "
        "like [1] unchanged. Keep drug names, lab values and units in their "
        "original form. Do not add or remove information. "
        "Reply ONLY with the JSON object."
    )
    try:
        completion = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": json.dumps(payload, ensure_ascii=False)},
            ],
            response_format={"type": "json_object"},
            temperature=0,
        )
        translated = json.loads(completion.choices[0].message.content)
        if set(translated.keys()) != set(payload.keys()):
            return payload
        return translated
    except Exception as e:
        print("Translation error:", e)
        return payload  