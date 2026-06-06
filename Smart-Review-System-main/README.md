# Smart Review System

AI-assisted academic project review and workflow platform for students, guides, panels, and administrators.

## Overview

Smart Review System helps manage project submissions, reviews, notifications, scheduling, reporting, and similarity analysis in one place. The app is split into three parts:

- `frontend/` — React + TypeScript dashboard UI
- `backend/` — Node.js + Express API
- `ai-service/` — FastAPI similarity engine

## Highlights

- Role-based access for student, guide, panel, and admin workflows
- JWT authentication with refresh support
- Live notifications and socket-driven updates
- Project documents, reviews, reports, and scheduling
- AI similarity scoring using Sentence Transformers
- PDF/report generation support in the UI

## Tech Stack

| Area | Stack |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, Zustand, React Query |
| Backend | Node.js, Express, MongoDB, Mongoose, JWT, Socket.io |
| AI Service | FastAPI, Sentence Transformers, PyTorch |
| Utilities | Axios, jsPDF, html2canvas, Recharts, Vitest, Jest |

## Requirements

- Node.js 18+ and npm
- Python 3.10+ for the AI service
- MongoDB running locally or remotely
- Git

## Project Structure

```text
Smart Review System/
├── ai-service/
│   ├── main.py
│   └── requirements.txt
├── backend/
│   ├── src/
│   └── package.json
├── frontend/
│   ├── src/
│   └── package.json
├── uploads/
└── README.md
```

## Environment Variables

Create a `.env` file in the project root for the backend:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/smart-review
JWT_SECRET=replace-with-a-long-random-string
JWT_REFRESH_SECRET=replace-with-another-long-random-string
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
AI_SERVICE_URL=http://127.0.0.1:8000
```

For the frontend, create `frontend/.env` if you want to override the API base URL:

```env
VITE_API_URL=http://localhost:5000
```

## Quick Start

Run each service in its own terminal.

### 1) Backend

```bash
cd backend
npm install
npm run dev
```

Default API URL: `http://localhost:5000/api`

### 2) Frontend

```bash
cd frontend
npm install
npm run dev
```

Default UI URL: `http://localhost:5173`

### 3) AI Service

```bash
cd ai-service
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python main.py
```

AI service URL: `http://localhost:8000`

## Demo Login

If the database is unavailable, the backend can still serve demo-mode auth and dashboard data.

Try these credentials:

- `admin@college.edu` / `123456`
- `guide@college.edu` / `123456`
- `leader@college.edu` / `123456`
- `member@college.edu` / `123456`

## Available Scripts

### Frontend

```bash
npm run dev
npm run build
npm run lint
npm run test
```

### Backend

```bash
npm run dev
npm run start
npm run test
```

## Main Features

- Authentication and role-based routing
- Student dashboard, proposal submission, implementation tracking, and feedback views
- Guide/panel evaluation screens
- Admin analytics and HOD dashboard
- Team, project, batch, schedule, notification, and document management
- Similarity analysis and AI risk scoring

## API Notes

Common base path: `/api`

Useful endpoints include:

- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `GET /api/dashboard`
- `GET /api/notifications`
- `GET /api/teams`
- `GET /api/reviews`
- `GET /api/documents`
- `GET /api/ai/risk-analysis`

## Troubleshooting

- If the frontend cannot reach the backend, check `VITE_API_URL` and `CORS_ORIGIN`.
- If MongoDB is offline, the backend may run in degraded/demo mode.
- If the AI service is slow on first launch, Sentence Transformers may still be downloading the model.
- If login fails, confirm the backend is running on port `5000` and the frontend is using the correct API URL.

## Notes

- Uploaded files are stored under `uploads/documents/`.
- The UI is optimized for a compact production-style layout.
- The project is intended for academic/demo use unless you provide production secrets and infrastructure.

## License

Academic project use only.
