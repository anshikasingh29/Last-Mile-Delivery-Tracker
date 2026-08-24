# Last-Mile Delivery Tracker

End-to-end delivery management platform built for the assignment requirements: customer ordering, configurable pricing, zone detection, intelligent agent assignment, live tracking, failed-delivery rescheduling, admin controls, and email/SMS notification hooks.

## Requirements covered

- Customer registration/login and admin-created orders
- Pickup/drop addresses with geocoded coordinates
- Admin-configurable zones and B2B/B2C rate cards
- Volumetric weight using `L × B × H ÷ 5000`
- Billable weight = max(actual, volumetric)
- COD surcharge by order type
- Quote displayed before confirmation
- Manual assignment or nearest available agent auto-assignment
- Agent status lifecycle: Picked Up → In Transit → Out for Delivery → Delivered / Failed
- Immutable tracking history with timestamp and actor
- Failed-delivery notification and customer rescheduling
- Agent reassignment after reschedule
- Customer tracking timeline
- Admin filtering by status/zone/agent
- Email + SMS integration hooks
- Role-based auth for customer / agent / admin

## Architecture

```text
React + Vite frontend
        |
        | REST / JWT
        v
FastAPI backend
  |      |       |
  |      |       +-- Nominatim geocoding (optional)
  |      +---------- SMTP / Twilio notifications (optional)
  +----------------- SQLAlchemy
                         |
                    SQLite / PostgreSQL
```

## Run the project

### 1. Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

If the backend is hosted elsewhere, create `frontend/.env` with:

```env
VITE_API_URL=https://YOUR-BACKEND/api
```

### 3. Quick verification

```bash
curl http://localhost:8000/api/health
cd backend
pytest -q
```

## Demo credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@example.com | Admin@123 |
| Customer | customer@example.com | Customer@123 |
| Agent | agent1@example.com | Agent@123 |

Demo zones and rate cards are seeded automatically on first backend start.

## Typical demo flow

1. Login as customer.
2. Create a delivery and use the location-detection buttons if changing the demo addresses.
3. Click **Calculate charge**. The UI shows pickup/drop zone, volumetric weight, billable weight, base charge, weight charge, COD surcharge and total.
4. Confirm the order.
5. Login as admin and call the assignment endpoint from Swagger, or use the API to manually assign an agent. For auto-assignment, omit `agent_id`.
6. Login as the assigned agent and move the order through the lifecycle.
7. If the agent marks it FAILED, login as customer and reschedule a new date.
8. The failed attempt remains in the immutable tracking timeline and the assignment is cleared so the next attempt can be assigned again.

## Deployment

The backend can run on Render/Railway/Fly.io or another Python host. The frontend can run on Vercel/Netlify or be built and served by the backend. For production, use PostgreSQL, a strong `SECRET_KEY`, real SMTP/Twilio credentials, HTTPS, and a persistent database.

## Submission hygiene

Do not commit `node_modules`, `.env`, `dist`, `.next`, editor folders, or the local SQLite database. The supplied submission guidelines require a public GitHub repository on the `main` branch and specifically exclude dependency folders, secrets and build artifacts. Keep dependencies minimal and ensure the app runs before submission.

## API documentation

After starting the backend, use:

- Swagger: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

See `backend/README.md` for the endpoint list, rate formula, notification setup, and database details.

## System design write-up

See `docs/SYSTEM_DESIGN.md` for the assignment's requested design explanation (under 800 words).
