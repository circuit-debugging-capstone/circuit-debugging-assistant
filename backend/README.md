# Local chat backend

This Django REST Framework service accepts a reference circuit **image**, a breadboard photo, and a message. It passes both images and the text conversation to a configured vision-capable AI provider. It is an exploratory visual baseline, not a verified circuit comparison engine.

## Start locally

Use Python 3.12 or newer. From `backend/`, copy `.env.example` to `.env`
if you don't already have one. Add the API key for the provider you want to use.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
set -a
. ./.env
set +a
.venv/bin/python manage.py runserver 127.0.0.1:8000
```

After editing `.env`, load it into your shell again and restart Django.

To use Gemini, set `GEMINI_API_KEY` on the backend and choose **Google Gemini**
in the chat. Get a key from [Google AI Studio](https://aistudio.google.com/apikey).
You can configure either provider or both. Gemini uses `gemini-3.1-flash-lite`
by default. Set `GEMINI_MODEL` to use another Gemini model that accepts images.
Each selection keeps its own conversation while the page is open. Sending a
message shares the reference image, board photo, and recent turns from that
conversation with the selected provider.

The local Vite frontend at `localhost:5173` or `127.0.0.1:5173` is allowed to call this route directly.

## API

`POST http://127.0.0.1:8000/api/chat/` with `multipart/form-data`:

| Field | Required | Meaning |
| --- | --- | --- |
| `reference` | Yes | Reference JPEG, PNG, or WebP image, up to 10 MB and 20 megapixels |
| `photo` | Yes | Breadboard JPEG, PNG, or WebP image, up to 10 MB and 20 megapixels |
| `message` | Yes | Current question, 1–2000 characters |
| `provider` | No | `openai` or `gemini`. If omitted, uses the backend's `AI_PROVIDER` setting. |
| `history` | No | JSON array of up to 12 prior `{ "role": "user" or "assistant", "content": "text" }` turns |

Returns `{ "reply": "..." }`. Validation errors return `400`, missing provider configuration returns `503`, and provider failures return `502`. The service stores neither images nor chat history. The frontend must resend both images and previous text turns for each message. This initial route accepts image references; `.sch` files need a separate parser or conversion step.

Example request:

```sh
curl -F 'reference=@reference.png' -F 'photo=@breadboard.jpg' \
  -F 'message=What visible differences do you see?' \
  http://127.0.0.1:8000/api/chat/
```

OpenAI uses `AI_MODEL` and `OPENAI_API_KEY`. Gemini uses `GEMINI_MODEL` and
`GEMINI_API_KEY`. Both implement `reply(ChatRequest)` in `chat_api/providers/`.

The route is intended for local development. Add authentication, request limits, deployment settings, and a deliberate data retention policy before exposing it publicly.

Run tests with `.venv/bin/python manage.py test`.
