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


# How to run:
*Feel free to skip the ```python -m venv venv```, ```pip install -r requirements.txt``` and ```python -m venv venv``` if you already installed the requirements*

To run both backend and frontend development silmultainiously: Create 2 branches - for backend and frontend. Create a worktree from one of them. Open both the branch and worktree in single workspace in VSCode and run backend app in the right folder and frontend in the right folder.

To run your app (both backend and frontend), follow these steps:

- Start Docker (for Redis & Postgres dependencies)

- Start backend services (Redis & Postgres) using Docker Compose:
```
docker-compose -f docker-compose-dev.yml up
```

- Go to backend dev branch (for example dev-improvements)
- Set up and activate your Python virtual environment for the backend - From the backend folder:
```
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

- Start the backend server (Uvicorn) - From the backend folder (with the venv activated):
```
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000 --reload-dir ./backend --reload-dir ../database --reload-dir ../config
```

- Now to set up the front end and front end development - Create a new worktree at the frontend commit (for example dev-shadcn-calendar) and add it in VSCode workspace
- Open new console in this workspace as root path and:
- Set up the frontend dependencies - From the frontend folder:
```
cd ../frontend
npm install
```

- Start the frontend (Vite) - From the frontend folder:
```
npm run dev
```

Now, your backend will be running on http://localhost:8000 and your frontend (Vite) on http://localhost:5173 (or as shown in the terminal).
