# Local backend

This Django REST Framework service accepts a reference circuit **image**, a breadboard photo, and a message. It passes both images and the text conversation to a configured vision-capable AI provider. It is an exploratory visual baseline, not a verified circuit comparison engine.

## Start locally

We use Python 3.12 or newer and PostgreSQL 17. Docker Compose runs a copy of
PostgreSQL on your machine. You can work on accounts without an AI key.

From `backend/`, run `cp .env.example .env` if you don't already have a
`.env` file. Keep your local database settings and API key in this file.
Then run these commands from the same directory.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
set -a
. ./.env
set +a
docker compose up -d --wait db
.venv/bin/python manage.py migrate
.venv/bin/python manage.py runserver 127.0.0.1:8000
```

Django now runs on port 8000. The database listens on `127.0.0.1:5433` by
default. When you're done, `docker compose stop db` stops PostgreSQL and keeps
your data for next time. If you change `.env`, run the three lines from
`set -a` to `set +a` again and restart Django so it picks up the changes.

If you already run PostgreSQL locally, you can skip the Docker command.
Create a database for this project and make your local database user its
owner. Update the `POSTGRES_*` settings in `.env` before starting Django.
To run the tests, that user also needs permission to create a test database.

## Account API

Django stores accounts and sessions in PostgreSQL. It hashes each password
before saving it. When someone signs in, their browser gets a session cookie.
That's how Django knows who they are when they refresh the page.

| Endpoint | Form fields | Success | Common errors |
| --- | --- | --- | --- |
| `GET /api/auth/session/` | None | 200 with the current user, or `{"user": null}` if signed out | 405 for the wrong HTTP method |
| `POST /api/auth/sign-up/` | `username`, `password1`, `password2` (repeat the password) | 201 with the new user, already signed in | 400 for invalid form fields, including a taken username or mismatched passwords. 403 if the CSRF check fails. 405 for the wrong method. |
| `POST /api/auth/sign-in/` | `username`, `password` | 200 with the signed-in user | 401 for missing or incorrect credentials. 403 if the CSRF check fails. 405 for the wrong method. |
| `POST /api/auth/sign-out/` | None | 200 with `{"user": null}` | 403 if the CSRF check fails. 405 for the wrong method. |

In React, use the paths in the table. Vite forwards them to Django.

1. When the page opens, call `GET /api/auth/session/`. If `builder` is signed
   in, you'll get `{"user": {"username": "builder"}}`. This call also sets
   the `csrftoken` cookie you'll need when you submit a form.
2. Send the form fields using `FormData` or `URLSearchParams`. For each POST
   to `/api/auth/`, read the current `csrftoken` cookie and send its value in the
   `X-CSRFToken` header. Django changes the token when someone signs in.
   The browser sends the session cookie for you.

The 400 and 401 responses include an `errors` object. Show each message
beside its field. If the key is `__all__`, show the message on the form as a
whole. A 403 response can be HTML.

If you run with `DJANGO_DEBUG=false`, set `DJANGO_SECRET_KEY` and use HTTPS
so the browser can send secure cookies.

## API

`POST http://127.0.0.1:8000/api/chat/` with `multipart/form-data`:

| Field | Required | Meaning |
| --- | --- | --- |
| `reference` | Yes | Reference JPEG, PNG, or WebP image, up to 10 MB and 20 megapixels |
| `photo` | Yes | Breadboard JPEG, PNG, or WebP image, up to 10 MB and 20 megapixels |
| `message` | Yes | Current question, 1–2000 characters |
| `history` | No | JSON array of up to 12 prior `{ "role": "user" or "assistant", "content": "text" }` turns |

Returns `{ "reply": "..." }`. Validation errors return `400`, missing provider configuration returns `503`, and provider failures return `502`. The service stores neither images nor chat history. The frontend must resend both images and previous text turns for each message. This initial route accepts image references; `.sch` files need a separate parser or conversion step.

Example request:

```sh
curl -F 'reference=@reference.png' -F 'photo=@breadboard.jpg' \
  -F 'message=What visible differences do you see?' \
  http://127.0.0.1:8000/api/chat/
```

The provider interface is in `chat_api/providers/base.py`. `AI_MODEL` and `OPENAI_API_KEY` can change without code changes for OpenAI models that accept image input. To use Gemini or another API, add one adapter implementing `reply(ChatRequest)` and register it in `chat_api/providers/factory.py`; the HTTP contract can stay the same.

The route is intended for local development. Add authentication, request limits, deployment settings, and a deliberate data retention policy before exposing it publicly.

Run tests with `.venv/bin/python manage.py test`.
