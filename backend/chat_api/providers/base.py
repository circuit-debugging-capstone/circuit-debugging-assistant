import base64
from dataclasses import dataclass
from typing import Protocol

SYSTEM_PROMPT = (
    "You are a prototype assistant for comparing a circuit reference image with "
    "photographs of a breadboard assembly. Describe only observations supported by "
    "the images and conversation. Distinguish observations from hypotheses, name "
    "uncertainty, and ask for a clearer view when a connection is obscured. Do not "
    "claim to have reconstructed all electrical connections, verified circuit "
    "operation, or detected hidden contact faults. Do not present visual guesses "
    "as definitive electrical diagnoses."
)


def image_url(mime_type: str, data: bytes) -> str:
    encoded = base64.b64encode(data).decode("ascii")
    return f"data:{mime_type};base64,{encoded}"


@dataclass(frozen=True)
class ImageInput:
    mime_type: str
    data: bytes


@dataclass(frozen=True)
class ChatTurn:
    role: str
    content: str


@dataclass(frozen=True)
class ChatRequest:
    reference: ImageInput
    photo: ImageInput
    message: str
    history: list[ChatTurn]


class VisionChatProvider(Protocol):
    def reply(self, request: ChatRequest) -> str: ...
