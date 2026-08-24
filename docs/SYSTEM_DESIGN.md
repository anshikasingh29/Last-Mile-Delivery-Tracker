# System Design — Last-Mile Delivery Tracker

## 1. Rate calculation engine

The pricing engine is deliberately database-driven. Every order stores pickup and drop coordinates, detected zones, dimensions, actual weight, volumetric weight, billable weight, order type, payment type and the final charge. The engine first resolves both locations to active delivery zones. It then computes volumetric weight using the assignment formula `L × B × H ÷ 5000` and uses the higher of actual and volumetric weight as billable weight. A rate card is selected using the B2B/B2C order type and the pickup/drop zone pair. The total is `base charge + billable weight × price per kg + COD surcharge`, where the COD surcharge is applied only to COD orders. Because the values live in `rate_cards`, an administrator can change pricing without changing application code.

## 2. Zone detection approach

The application accepts an address plus coordinates. Coordinates can be obtained through the backend geocoding endpoint, which uses OpenStreetMap Nominatim when enabled. Admin-created zones are stored as rectangular geographic boundaries (`min/max latitude/longitude`). A point-in-bounding-box lookup determines the pickup and drop zone. This approach is simple, explainable and suitable for the assignment; a production implementation can replace the bounding-box check with PostGIS polygons without changing the pricing interface.

## 3. Auto-assignment logic

Delivery agents have role, availability and current latitude/longitude fields. When an admin requests auto-assignment, the backend filters to active agents marked available and having a known location. It computes Haversine distance from the pickup point to every candidate and selects the nearest agent. The selected agent is marked unavailable to prevent simultaneous assignment. Manual assignment is also supported for operational overrides. On successful delivery, the assigned agent becomes available again.

## 4. Order lifecycle and immutable history

Orders expose a controlled lifecycle: `PLACED → PICKED_UP → IN_TRANSIT → OUT_FOR_DELIVERY → DELIVERED` or `FAILED`. Every status change creates a separate `tracking_events` row containing the order, status, timestamp, actor and note. The event rows are never updated as part of a status change, so the customer and admin can see the complete chronological trail. Agents are restricted to valid forward transitions, while admins have an operational override capability.

## 5. Failed delivery handling

When an agent marks an order as failed, the reason is stored and a tracking event is created. Email and SMS notification adapters are invoked; when credentials are absent, the application logs a demo notification so local evaluation still works. The customer can then submit a new delivery date. Rescheduling creates a `RESCHEDULED` event, releases the previous agent, clears the assignment, and leaves the failed attempt visible in history. The order can subsequently be assigned to an available agent for the new attempt.

## 6. Security and deployment

JWT bearer authentication separates customer, agent and admin permissions. Passwords are stored using PBKDF2-SHA256 rather than plaintext. SQLite is the default evaluation database, while the same SQLAlchemy models can use PostgreSQL via `DATABASE_URL`. CORS, secret key, geocoding, SMTP and Twilio configuration are environment-driven.
