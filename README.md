# CyberSec Awareness Chatbot

FastAPI + React demo chatbot that answers cybersecurity awareness questions using a Chroma vector store (RAG) and can respond in Slack.

## Prerequisites
- Python 3.10+
- Node.js 18+

## Backend setup
1. Create and activate a virtualenv (optional).
2. Install deps: `pip install -r requirements.txt`
3. Build the vector DB (first run only): `python app/kb-processor.py`
4. Run the API: `uvicorn app.main:app --reload --host 0.0.0.0 --port 8000`

Environment variables (optional):
- `SLACK_BOT_TOKEN` and `SLACK_SIGNING_SECRET` for Slack integration.

## Frontend setup
1. `cd frontend`
2. `npm install`
3. `npm start` (runs on port 3000). Backend URL is `http://localhost:8000` in `App.tsx`.

## Quick test
- `pytest app/test_api.py` (checks health, topics, and metrics endpoints).

## Notes
- If the vector DB is missing, the API stays up and returns a clear message: run `app/kb-processor.py` to build it.
- Logging is minimal and avoids PII; metrics are derived from these logs.
