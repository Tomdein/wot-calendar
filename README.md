# Calendar App

A simple calendar web application with:
- React + Tailwind frontend
- FastAPI backend
- SQLite database
- Admin whitelist for event creation
- Optional Discord integration
- Dockerized deployment with Nginx serving the frontend

---

## 📂 Project Structure
```
project-root/
│
├── backend/
│ ├── main.py
│ ├── requirements.txt
│ ├── admins.txt
│ └── ...
│
├── frontend/
│ ├── src/
│ │ └── App.jsx
│ ├── package.json
│ ├── Dockerfile
│ └── nginx.conf
│
├── docker-compose.yml
└── README.md
```

## 🚀 Running Locally (development mode)

### 1. Backend (FastAPI)
```bash
cd backend
python -m venv venv
source venv/bin/activate   # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000 
# ...app/main.py = app.main:app https://stackoverflow.com/questions/60819376/fastapi-throws-an-error-error-loading-asgi-app-could-not-import-module-api
```

The API will be available at: http://localhost:8000


### 2. Frontend (React)
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at: http://localhost:5173 (default for Vite)

## Running with Docker
### Build & Start
```
docker-compose up --build
```

This starts:
  - backend (FastAPI + Uvicorn on port 8000)
  - frontend (React built and served by Nginx on port 3000)

Visit: http://localhost:3000

### Configuration
  - Admin whitelist: edit backend/admins.txt (one nick per line).
  - Database: SQLite file auto-created in backend/.
  - Event types: hardcoded in backend (main.py), adjust as needed.
  - Discord integration: planned via webhook (not yet implemented).

## Useful Commands
### Backend
uvicorn main:app --reload

### Frontend
npm run dev   # development
npm run build # production build

### Docker
docker-compose down -v   # stop and remove containers + volumes
docker-compose logs -f   # follow logs