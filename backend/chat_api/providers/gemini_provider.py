from openai import OpenAI

from .base import SYSTEM_PROMPT, ChatRequest, image_url


class GeminiProvider:
    def __init__(self, api_key: str, model: str):
        self.model = model
        self.client = OpenAI(
            api_key=api_key,
            base_url="https://generativelanguage.googleapis.com/v1beta/openai/",
        )

    def reply(self, request: ChatRequest) -> str:
        messages = [{"role": "system", "content": SYSTEM_PROMPT}]
        messages.extend(
            {"role": turn.role, "content": turn.content} for turn in request.history
        )
        parts = []
        for label, image in (
            ("Reference circuit image:", request.reference),
            ("Photograph of the actual breadboard assembly:", request.photo),
        ):
            parts.append({"type": "text", "text": label})
            parts.append(
                {
                    "type": "image_url",
                    "image_url": {"url": image_url(image.mime_type, image.data)},
                }
            )
        parts.append({"type": "text", "text": request.message})
        messages.append({"role": "user", "content": parts})
        response = self.client.chat.completions.create(
            model=self.model, messages=messages
        )
        if response.choices:
            text = response.choices[0].message.content
            if text and text.strip():
                return text.strip()
        raise RuntimeError("Gemini returned no text response")
