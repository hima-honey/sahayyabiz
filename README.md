# SahayaBiz — Voice-First Livelihood & Entrepreneurship Platform

SahayaBiz is an AI-powered, voice-first entrepreneurship support platform designed primarily for rural and underserved women in India—including women without reliable family or financial backing.

## Architecture

- **Frontend (`/frontend`)**: React.js + Vite + React Router + Tailwind CSS + Web Speech API (Speech-to-Text & Text-to-Speech across 6 Indian languages).
- **Backend (`/backend`)**: Python Flask REST API + PyMongo (with automatic local `mongomock` JSON-persisted fallback when a local/Atlas MongoDB instance is not running) + JWT authentication + Google `google-genai` (`gemini-3.8-flash`) with an intelligent offline guidance fallback.

## Main Pages (All 14 Implemented)

1. `/` — Home
2. `/about` — About SahayaBiz
3. `/opportunities` — Explore Business Opportunities
4. `/ai-companion` — AI Business Companion
5. `/planner` — Business Planner
6. `/pricing` — Smart Pricing Calculator
7. `/demand` — Local Demand Intelligence
8. `/suppliers` — Supplier Discovery
9. `/customers` — Customer Connect
10. `/mentors` — Mentor Connect
11. `/support` — Business Support Navigator
12. `/auth` — Login and Registration (with 1-Click Demo Entrepreneur & Demo Admin)
13. `/dashboard` — User Dashboard
14. `/admin` — Admin Dashboard

## Running Locally

### 1. Backend (Flask + MongoDB)
```bash
cd backend
cp .env.example .env
# Optionally set MONGO_URI and GEMINI_API_KEY in .env
./.venv/bin/python run.py
```
Backend runs on `http://localhost:5001`.

### 2. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173` and proxies `/api/*` to Flask.

### 3. Run Backend Tests
```bash
cd backend
./.venv/bin/pytest -v
```

## Sample Data Transparency
All pre-loaded success stories, testimonials, regional demand signals, supplier directories, buyer leads, and mentor profiles are clearly labelled as illustrative sample data.
