import json
import os
from typing import List

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from langchain_openai import ChatOpenAI

load_dotenv()

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
MODEL_NAME = os.getenv("MODEL_NAME", "gpt-4o-mini")

if not OPENAI_API_KEY:
    raise RuntimeError("OPENAI_API_KEY is not set")

app = FastAPI(title="AI-powered Analytics Dashboard API")

origins = [
    origin.strip()
    for origin in os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:5175,http://localhost:5500,http://127.0.0.1:5500",
    ).split(",")
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

llm = ChatOpenAI(model=MODEL_NAME, temperature=0.1)


class ChatRequest(BaseModel):
    question: str


class ChatResponse(BaseModel):
    answer: str


def load_data():
    data_path = os.path.join(os.path.dirname(__file__), "data.json")
    with open(data_path, "r", encoding="utf-8") as f:
        return json.load(f)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/analytics/summary")
def analytics_summary():
    data = load_data()
    return data["summary"]


@app.get("/analytics/daily")
def analytics_daily():
    data = load_data()
    return data["daily"]


@app.post("/chat", response_model=ChatResponse)
def chat(req: ChatRequest):
    data = load_data()
    summary = data["summary"]
    daily = data["daily"]

    context_lines: List[str] = []
    context_lines.append("SUMMARY METRICS:")
    for k, v in summary.items():
        context_lines.append(f"- {k}: {v}")
    context_lines.append("\nDAILY METRICS:")
    for row in daily:
        context_lines.append(
            f"- {row['date']}: revenue={row['revenue']}, orders={row['orders']}, users={row['active_users']}"
        )

    context_text = "\n".join(context_lines)

    system_prompt = (
        "You are a senior data analyst assistant. Use ONLY the analytics data "
        "in the context to answer questions. Be concise, numeric where possible, "
        "and highlight trends. If something is not in the data, say so.\n\n"
        f"ANALYTICS CONTEXT:\n{context_text}"
    )

    messages = [
        ("system", system_prompt),
        ("user", req.question),
    ]

    result = llm.invoke(messages)
    answer = result.content if hasattr(result, "content") else str(result)

    return ChatResponse(answer=answer)
