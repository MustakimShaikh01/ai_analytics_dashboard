# AI-powered Analytics Dashboard (Cards + Table + Chat)

Hi, I'm Mustakim 👋

This project is a small **AI-powered analytics dashboard**:
- Backend exposes analytics data (mock business metrics)
- Frontend shows summary cards + a data table
- Integrated **AI chat assistant** that understands the analytics and answers questions

This project demonstrates:
- Full-stack dashboard (API + UI)
- AI assistant grounded in analytics context
- Clean separation of concerns and reusable endpoints

---

## 1. Tech Stack

**Backend**
- Python 3.10+
- FastAPI
- python-dotenv
- LangChain + OpenAI (ChatOpenAI)

**Frontend**
- HTML + CSS + JavaScript
- Responsive layout with cards, table, and chat panel

---

## 2. Structure

```text
ai_analytics_dashboard/
  README.md
  backend/
    app.py
    requirements.txt
    .env.example
    data.json
  frontend/
    index.html
    style.css
    main.js
```

---

## 3. Environment Variables

Create `backend/.env`:

```env
OPENAI_API_KEY=your_openai_api_key_here
MODEL_NAME=gpt-4o-mini
ALLOWED_ORIGINS=http://localhost:5175,http://localhost:5500,http://127.0.0.1:5500
```

---

## 4. Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env  # then fill OPENAI_API_KEY, etc.
uvicorn app:app --reload --port 8003
```

Backend URL: `http://localhost:8003`

---

## 5. Frontend Setup

```bash
cd frontend
python -m http.server 5175
```

Open: `http://localhost:5175`

---

## 6. API Endpoints

- `GET /analytics/summary`
  - Returns high-level KPIs (total revenue, total orders, active users, conversion rate)

- `GET /analytics/daily`
  - Returns a small time-series (daily revenue and orders)

- `POST /chat`
  - Body: `{ "question": "How is the revenue trending?" }`
  - Uses `ChatOpenAI` with the summary + daily metrics as context
  - Returns: `{ "answer": "..." }`

---

## 7. What This Demonstrates for the Job

- **Full Stack Development**
  - Building a mini-dashboard UI and wiring it to a backend API
  - Stateless REST endpoints for analytics

- **AI Integration**
  - Steering the model with structured business metrics
  - Using system prompts to align the assistant with business-style answers

- **Module Training & Data Handling**
  - Although using mock data, the structure is ready for plugging in a real DB or data warehouse.

You can introduce it like:  
> “I built an AI-powered analytics dashboard: the backend aggregates metrics, and an AI assistant answers questions about trends, KPIs, and anomalies.”

---

## 8. Run Summary

```bash
# backend
cd backend
uvicorn app:app --reload --port 8003

# frontend
cd ../frontend
python -m http.server 5175
```

Then open the dashboard in browser and start chatting with your data assistant 🚀
