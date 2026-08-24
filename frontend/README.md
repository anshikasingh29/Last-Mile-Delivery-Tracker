# Frontend

React + Vite frontend for the Last-Mile Delivery Tracker.

## Structure

```text
src/
├── App.jsx                 # Authenticated application shell and view routing
├── main.jsx                # React entry point
├── api.js                  # REST API client and endpoint helpers
├── components/             # Reusable UI components
│   ├── Header.jsx
│   ├── OrderDetail.jsx
│   ├── OrderTable.jsx
│   ├── QuotePreview.jsx
│   ├── StatCard.jsx
│   ├── StatusBadge.jsx
│   ├── TrackingTimeline.jsx
│   └── Workflow.jsx
└── pages/                  # Screen-level application views
    ├── Admin.jsx
    ├── Auth.jsx
    ├── Dashboard.jsx
    ├── NewOrder.jsx
    └── Orders.jsx
```

## Run

```bash
npm install
npm run dev
```

The default API URL is `http://localhost:8000/api`. To point the frontend at another backend, create `.env` from `.env.example` and set `VITE_API_URL`.

## Build

```bash
npm run build
npm run preview
```
