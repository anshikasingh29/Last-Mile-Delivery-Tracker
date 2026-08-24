import httpx
import math, uuid
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from . import models

STATUSES = ["PLACED", "PICKED_UP", "IN_TRANSIT", "OUT_FOR_DELIVERY", "DELIVERED", "FAILED", "RESCHEDULED"]
ALLOWED = {
    "PLACED": {"PICKED_UP", "FAILED"},
    "PICKED_UP": {"IN_TRANSIT", "FAILED"},
    "IN_TRANSIT": {"OUT_FOR_DELIVERY", "FAILED"},
    "OUT_FOR_DELIVERY": {"DELIVERED", "FAILED"},
    "FAILED": {"RESCHEDULED"},
    "RESCHEDULED": {"PICKED_UP", "FAILED"},
    "DELIVERED": set(),
}

def detect_zone(db: Session, lat: float | None, lng: float | None) -> models.Zone:
    if lat is None or lng is None:
        raise ValueError("Coordinates are required for zone detection. Provide latitude/longitude or configure geocoding.")
    zone = db.query(models.Zone).filter(
        models.Zone.active == True,
        models.Zone.min_lat <= lat, models.Zone.max_lat >= lat,
        models.Zone.min_lng <= lng, models.Zone.max_lng >= lng,
    ).first()
    if not zone:
        raise ValueError("No active delivery zone covers the supplied location.")
    return zone

def find_rate(db: Session, order_type: str, from_id: int, to_id: int) -> models.RateCard:
    rate = db.query(models.RateCard).filter(
        models.RateCard.active == True,
        models.RateCard.order_type == order_type.upper(),
        models.RateCard.zone_from_id == from_id,
        models.RateCard.zone_to_id == to_id,
    ).first()
    if not rate:
        raise ValueError(f"No active rate card for {order_type} from zone {from_id} to zone {to_id}.")
    return rate

def calculate_quote(db: Session, data) -> dict:
    if data.order_type.upper() not in {"B2B", "B2C"}:
        raise ValueError("order_type must be B2B or B2C")
    if data.payment_type.upper() not in {"PREPAID", "COD"}:
        raise ValueError("payment_type must be Prepaid or COD")
    pickup = detect_zone(db, data.pickup_lat, data.pickup_lng)
    drop = detect_zone(db, data.drop_lat, data.drop_lng)
    volumetric = (data.length_cm * data.breadth_cm * data.height_cm) / 5000
    billable = max(data.actual_weight_kg, volumetric)
    rate = find_rate(db, data.order_type.upper(), pickup.id, drop.id)
    weight_charge = billable * rate.price_per_kg
    cod = rate.cod_surcharge if data.payment_type.upper() == "COD" else 0
    return {
        "pickup_zone": pickup, "drop_zone": drop,
        "volumetric_weight_kg": round(volumetric, 2), "billable_weight_kg": round(billable, 2),
        "base_charge": rate.base_charge, "weight_charge": round(weight_charge, 2),
        "cod_surcharge": cod, "total_charge": round(rate.base_charge + weight_charge + cod, 2)
    }

def make_tracking_code():
    return "LMD-" + uuid.uuid4().hex[:10].upper()

def haversine_km(lat1, lng1, lat2, lng2):
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2-lat1); dl = math.radians(lng2-lng1)
    a = math.sin(dp/2)**2 + math.cos(p1)*math.cos(p2)*math.sin(dl/2)**2
    return 2*r*math.asin(math.sqrt(a))

def nearest_available_agent(db: Session, pickup_lat: float, pickup_lng: float):
    agents = db.query(models.User).filter(models.User.role == "agent", models.User.is_active == True, models.User.available == True).all()
    candidates = [a for a in agents if a.current_lat is not None and a.current_lng is not None]
    if not candidates: return None
    return min(candidates, key=lambda a: haversine_km(pickup_lat, pickup_lng, a.current_lat, a.current_lng))

def add_event(db, order, status, actor_id, note=None):
    event = models.TrackingEvent(order_id=order.id, status=status, actor_id=actor_id, note=note)
    db.add(event); db.flush()
    order.status = status
    return event


def geocode_address(address: str, settings):
    if not settings.geocoding_enabled:
        return None
    try:
        r = httpx.get(settings.nominatim_url, params={"q": address, "format": "json", "limit": 1}, headers={"User-Agent": settings.nominatim_user_agent}, timeout=10)
        r.raise_for_status()
        rows = r.json()
        if not rows: return None
        return {"lat": float(rows[0]["lat"]), "lng": float(rows[0]["lon"]), "display_name": rows[0].get("display_name", address)}
    except Exception:
        return None
