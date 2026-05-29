# MediMate

Medicine reminder app with a Flask backend, a user reminder portal, and an admin dashboard.

## Apps

- `backend/`: Flask + SQLite + JWT API
- `user-frontend/`: React/Vite medicine reminder app
- `admin-frontend/`: React/Vite admin dashboard

## Seed Accounts

- Admin: `admin@healthcare.com` / `admin123`
- User: `user@healthcare.com` / `user123`

## Backend Setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy ..\.env.example .env
flask --app app init-db
flask --app app seed-db
python app.py
```

Backend runs on `http://localhost:5000`.

## Frontend Setup

Run each frontend in its own terminal:

```bash
cd user-frontend
npm install
npm run dev
```

```bash
cd admin-frontend
npm install
npm run dev
```

Default frontend ports:

- User: `http://localhost:5173`
- Admin: `http://localhost:5175`

If needed, add `.env` files in each frontend with:

```bash
VITE_API_URL=http://localhost:5000
```

## Core Features

- User authentication with role-aware protected routes
- Exact-time medicine reminders with repeat schedules
- Fullscreen in-app reminder alerts plus optional browser notifications
- Health history tracking with secure report uploads in `backend/uploads/`
- Rule-based exercise recommendations from health history
- Gemini chatbot integration via backend-only API key usage

## Suggested Next Improvements

- Add database migrations with Flask-Migrate
- Persist reminder acknowledgements or dose completion history on the backend
- Add tests for API contracts and React flows
