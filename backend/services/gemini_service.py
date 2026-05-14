import requests
from flask import current_app


DISCLAIMER = (
    "This chatbot is not a replacement for professional medical advice. "
    "Please consult a licensed healthcare professional for diagnosis or treatment."
)


def ask_gemini(message):
    api_key = current_app.config.get("GEMINI_API_KEY")
    if not api_key:
        return (
            f"I can help with general wellness guidance, but the Gemini API key is not configured. "
            f"{DISCLAIMER}"
        )

    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        f"{current_app.config['GEMINI_MODEL']}:generateContent?key={api_key}"
    )
    prompt = (
        "You are a healthcare support assistant. Provide high-level, cautious, non-diagnostic "
        "information. Keep answers concise and safe. Always end with this disclaimer: "
        f"{DISCLAIMER}\n\nUser question: {message}"
    )
    response = requests.post(
        url,
        json={"contents": [{"parts": [{"text": prompt}]}]},
        timeout=30,
    )
    response.raise_for_status()
    data = response.json()
    candidates = data.get("candidates", [])
    if not candidates:
        return DISCLAIMER
    return candidates[0]["content"]["parts"][0]["text"]
