# Backend — Last-Mile Delivery Tracker

FastAPI + SQLAlchemy backend for the assignment. It provides role-based authentication, order pricing, zone detection, nearest-agent assignment, immutable tracking events, failed-delivery rescheduling, and notification hooks.

## Run locally

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

Open Swagger at `http://localhost:8000/docs`.

## Demo users

- Admin: `admin@example.com` / `Admin@123`
- Customer: `customer@example.com` / `Customer@123`
- Agent: `agent1@example.com` / `Agent@123`

## Database

SQLite is the default for evaluation. Set `DATABASE_URL` to a PostgreSQL SQLAlchemy URL for deployment. Tables are created automatically on startup.

Core tables: `users`, `zones`, `rate_cards`, `orders`, `tracking_events`.

## Rate calculation

1. Detect pickup and drop zone from coordinates against active zone bounding boxes.
2. Calculate volumetric weight: `L × B × H ÷ 5000`.
3. Bill the higher of actual and volumetric weight.
4. Select the active rate card by `order_type` (B2B/B2C), pickup zone and drop zone.
5. Calculate `base_charge + billable_weight × price_per_kg`.
6. Add the configured COD surcharge when payment type is COD.
7. Return the quote before order confirmation.

All rates are stored in the database and are not hardcoded in the pricing engine.

## API summary

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/me`

### Orders
- `GET /api/orders`
- `POST /api/orders/quote`
- `POST /api/orders`
- `GET /api/orders/{id}`
- `POST /api/orders/{id}/assign` — admin; omit `agent_id` for nearest available agent
- `POST /api/orders/{id}/status` — agent/admin
- `POST /api/orders/{id}/reschedule` — customer after FAILED

### Admin configuration
- `GET/POST /api/zones`
- `GET/POST /api/rates`
- `GET /api/agents`
- `GET /api/admin/stats`

### Agent
- `POST /api/agents/location`

### Utility
- `GET /api/geocode?q=...`
- `GET /api/health`

## Notifications

If SMTP/Twilio variables are configured, status changes send real email/SMS. Without credentials, the application logs demo notifications instead of failing the order workflow.
