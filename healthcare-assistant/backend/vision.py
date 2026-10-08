import base64
import io
import re

from PIL import Image

VISION_MODEL = "qwen/qwen3.8-27b"
MAX_SIDE = 1024

PROMPT = """You are helping a clinician by describing a medical image.
Rules:
- First say what kind of image this appears to be (for example chest X-ray, CT slice, ECG, ultrasound, skin photo). If it is not a medical image, say so and stop.
- Describe only what is visible. Give 3 to 6 short bullet points of notable observations.
- Mention image-quality problems that limit interpretation.
- Do NOT give a definitive diagnosis. Use cautious wording like "appears" or "may suggest".
- End with this exact line: Needs review by a qualified radiologist or clinician.
Clinical context: {context}"""


def prepare_image(data: bytes) -> str:
    img = Image.open(io.BytesIO(data)).convert("RGB")
    img.thumbnail((MAX_SIDE, MAX_SIDE))  # smaller image = faster and cheaper
    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=85)
    return base64.b64encode(buf.getvalue()).decode("utf-8")


def analyse_image(client, filename: str, data: bytes, context: str) -> str:
    try:
        b64 = prepare_image(data)
        completion = client.chat.completions.create(
            model=VISION_MODEL,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": PROMPT.format(context=context[:500])},
                        {
                            "type": "image_url",
                            "image_url": {"url": f"data:image/jpeg;base64,{b64}"},
                        },
                    ],
                }
            ],
            temperature=0.2,
            max_completion_tokens=1500,
        )
        text = completion.choices[0].message.content or ""
        text = re.sub(r"<think>.*?</think>", "", text, flags=re.DOTALL)  # drop reasoning
        return text.strip() or "The model returned no description."
    except Exception as e:
        print("Vision error:", filename, e)
        return "This image could not be analysed."