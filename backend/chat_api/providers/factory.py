import os

from .base import ChatRequest
from .gemini_provider import GeminiProvider
from .openai_provider import OpenAIProvider


class ProviderConfigurationError(Exception):
    pass


class MockProvider:
    def reply(self, request: ChatRequest) -> str:
        return (
            f"[Mock AI Reply] Received message: '{request.message}' | "
            f"Reference: {request.reference.mime_type} "
            f"({len(request.reference.data)} bytes) | "
            f"Photo: {request.photo.mime_type} ({len(request.photo.data)} bytes) | "
            f"History turns: {len(request.history)}"
        )


def get_provider(provider: str | None = None):
    if provider is None:
        provider = os.environ.get("AI_PROVIDER", "openai").strip().lower()
    if provider == "mock":
        return MockProvider()
    if provider == "openai":
        key = os.environ.get("OPENAI_API_KEY", "").strip()
        model = os.environ.get("AI_MODEL", "gpt-6-astra").strip()
        if not key:
            raise ProviderConfigurationError("OPENAI_API_KEY is not configured")
        if not model:
            raise ProviderConfigurationError("AI_MODEL is not configured")
        return OpenAIProvider(api_key=key, model=model)
    if provider == "gemini":
        key = os.environ.get("GEMINI_API_KEY", "").strip()
        if not key:
            raise ProviderConfigurationError("GEMINI_API_KEY is not configured")
        model = os.environ.get("GEMINI_MODEL", "gemini-3.1-flash-lite").strip()
        if not model:
            raise ProviderConfigurationError("GEMINI_MODEL is not configured")
        return GeminiProvider(api_key=key, model=model)
    raise ProviderConfigurationError(f"AI_PROVIDER '{provider}' is not supported")
