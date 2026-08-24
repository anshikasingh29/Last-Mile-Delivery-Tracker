from datetime import datetime
from pathlib import Path
from fastapi import Depends, FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from sqlalchemy import func
from .config import settings
from .db import Base, engine, get_db, SessionLocal
from . import models, schemas
from .security import create_token, decode_token, hash_password, verify_password
from .services import calculate_quote, nearest_available_agent, add_event, ALLOWED, make_tracking_code, geocode_address
from .notifications import notify_status

Base.metadata.create_all(bind=engine)
app = FastAPI(title=settings.app_name, version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=[x.strip() for x in settings.cors_origins.split(",") if x.strip()], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])


def current_user(db: Session = Depends(get_db), authorization: str | None = None):
    # FastAPI Header dependency is kept explicit below; this function is not used directly.
    return None

from fastapi import Header

def get_current_user(authorization: str = Header(default=""), db: Session = Depends(get_db)):
    if not authorization.startswith("Bearer "):
        raise HTTPException(401, "Bearer token required")
    try: payload = decode_token(authorization.split(" ", 1)[1]); uid = int(payload["sub"])
    except Exception: raise HTTPException(401, "Invalid or expired token")
    user = db.get(models.User, uid)
    if not user or not user.is_active: raise HTTPException(401, "User is inactive or missing")
    return user

def require_roles(*roles):
    def dep(user=Depends(get_current_user)):
        if user.role not in roles: raise HTTPException(403, "Insufficient permissions")
        return user
    return dep

@app.get("/api/health")
def health(): return {"status":"ok", "service":settings.app_name}

@app.post("/api/auth/register", response_model=schemas.TokenOut)
def register(data: schemas.UserCreate, db: Session = Depends(get_db)):
    if db.query(models.User).filter(models.User.email == data.email).first(): raise HTTPException(409, "Email already registered")
    user = models.User(name=data.name, email=data.email, phone=data.phone, password_hash=hash_password(data.password), role="customer")
    db.add(user); db.commit(); db.refresh(user)
    return {"access_token": create_token(user.id, user.role), "user": user}

@app.post("/api/auth/login", response_model=schemas.TokenOut)
def login(data: schemas.Login, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == data.email).first()
    if not user or not verify_password(data.password, user.password_hash): raise HTTPException(401, "Invalid email or password")
    return {"access_token": create_token(user.id, user.role), "user": user}

@app.get("/api/me", response_model=schemas.UserOut)
def me(user=Depends(get_current_user)): return user

@app.get("/api/geocode")
def geocode(q: str, user=Depends(get_current_user)):
    result = geocode_address(q, settings)
    if not result: raise HTTPException(404, "Address could not be geocoded")
    return result

@app.post("/api/orders/quote", response_model=schemas.QuoteOut)
def quote(data: schemas.OrderCreate, user=Depends(get_current_user), db: Session = Depends(get_db)):
    try: return calculate_quote(db, data)
    except ValueError as e: raise HTTPException(400, str(e))

@app.post("/api/orders", response_model=schemas.OrderOut)
def create_order(data: schemas.OrderCreate, user=Depends(get_current_user), db: Session = Depends(get_db)):
    customer_id = data.customer_id if user.role == "admin" and data.customer_id else user.id
    if user.role == "customer" and data.customer_id and data.customer_id != user.id: raise HTTPException(403, "Cannot create an order for another customer")
    customer = db.get(models.User, customer_id)
    if not customer: raise HTTPException(404, "Customer not found")
    try: q = calculate_quote(db, data)
    except ValueError as e: raise HTTPException(400, str(e))
    order = models.Order(tracking_code=make_tracking_code(), customer_id=customer_id, pickup_address=data.pickup_address, drop_address=data.drop_address,
        pickup_lat=data.pickup_lat, pickup_lng=data.pickup_lng, drop_lat=data.drop_lat, drop_lng=data.drop_lng,
        pickup_zone_id=q["pickup_zone"].id, drop_zone_id=q["drop_zone"].id, length_cm=data.length_cm, breadth_cm=data.breadth_cm,
        height_cm=data.height_cm, actual_weight_kg=data.actual_weight_kg, volumetric_weight_kg=q["volumetric_weight_kg"], billable_weight_kg=q["billable_weight_kg"],
        order_type=data.order_type.upper(), payment_type=data.payment_type.upper(), charge=q["total_charge"], cod_surcharge=q["cod_surcharge"], status="PLACED")
    db.add(order); db.flush(); add_event(db, order, "PLACED", user.id, "Order created"); db.commit(); db.refresh(order); notify_status(order, customer)
    return serialize_order(order)

def serialize_order(o):
    return {"id":o.id,"tracking_code":o.tracking_code,"customer_id":o.customer_id,"agent_id":o.agent_id,"pickup_address":o.pickup_address,"drop_address":o.drop_address,
        "pickup_zone":o.pickup_zone.name if o.pickup_zone else None,"drop_zone":o.drop_zone.name if o.drop_zone else None,"actual_weight_kg":o.actual_weight_kg,
        "volumetric_weight_kg":o.volumetric_weight_kg,"billable_weight_kg":o.billable_weight_kg,"order_type":o.order_type,"payment_type":o.payment_type,
        "charge":o.charge,"cod_surcharge":o.cod_surcharge,"status":o.status,"failure_reason":o.failure_reason,"rescheduled_date":o.rescheduled_date,
        "created_at":o.created_at,"tracking":[{"status":e.status,"note":e.note,"created_at":e.created_at,"actor_id":e.actor_id} for e in o.tracking_events]}

@app.get("/api/orders", response_model=list[schemas.OrderOut])
def list_orders(status_filter: str | None = Query(None, alias="status"), zone_id: int | None = None, agent_id: int | None = None, user=Depends(get_current_user), db: Session = Depends(get_db)):
    q = db.query(models.Order)
    if user.role == "customer": q = q.filter(models.Order.customer_id == user.id)
    if user.role == "agent": q = q.filter(models.Order.agent_id == user.id)
    if status_filter: q = q.filter(models.Order.status == status_filter.upper())
    if zone_id: q = q.filter((models.Order.pickup_zone_id == zone_id) | (models.Order.drop_zone_id == zone_id))
    if agent_id: q = q.filter(models.Order.agent_id == agent_id)
    return [serialize_order(o) for o in q.order_by(models.Order.created_at.desc()).all()]

@app.get("/api/orders/{order_id}", response_model=schemas.OrderOut)
def get_order(order_id: int, user=Depends(get_current_user), db: Session = Depends(get_db)):
    o = db.get(models.Order, order_id)
    if not o: raise HTTPException(404, "Order not found")
    if user.role == "customer" and o.customer_id != user.id: raise HTTPException(403, "Not your order")
    if user.role == "agent" and o.agent_id != user.id: raise HTTPException(403, "Order not assigned to you")
    return serialize_order(o)

@app.post("/api/orders/{order_id}/assign", response_model=schemas.OrderOut)
def assign_order(order_id: int, data: schemas.AssignAgent | None = None, user=Depends(require_roles("admin")), db: Session = Depends(get_db)):
    o = db.get(models.Order, order_id)
    if not o: raise HTTPException(404, "Order not found")
    agent = db.get(models.User, data.agent_id) if data else nearest_available_agent(db, o.pickup_lat, o.pickup_lng)
    if not agent or agent.role != "agent" or not agent.is_active: raise HTTPException(400, "No valid delivery agent available")
    o.agent_id = agent.id; agent.available = False; db.commit(); db.refresh(o); return serialize_order(o)

@app.post("/api/orders/{order_id}/status", response_model=schemas.OrderOut)
def update_status(order_id: int, data: schemas.StatusUpdate, user=Depends(get_current_user), db: Session = Depends(get_db)):
    o = db.get(models.Order, order_id)
    if not o: raise HTTPException(404, "Order not found")
    if user.role == "agent" and o.agent_id != user.id: raise HTTPException(403, "Order not assigned to you")
    if user.role not in {"admin","agent"}: raise HTTPException(403, "Only admin or assigned agent can update status")
    new_status = data.status.upper()
    if new_status not in ALLOWED: raise HTTPException(400, "Invalid status")
    if new_status not in ALLOWED.get(o.status, set()) and user.role != "admin": raise HTTPException(400, f"Cannot move from {o.status} to {new_status}")
    if new_status == "FAILED": o.failure_reason = data.failure_reason or data.note or "Delivery failed"
    add_event(db, o, new_status, user.id, data.note or o.failure_reason)
    if new_status in {"DELIVERED", "FAILED"} and o.agent_id: db.get(models.User, o.agent_id).available = True
    db.commit(); db.refresh(o); notify_status(o, o.customer); return serialize_order(o)

@app.post("/api/orders/{order_id}/reschedule", response_model=schemas.OrderOut)
def reschedule(order_id: int, data: schemas.Reschedule, user=Depends(get_current_user), db: Session = Depends(get_db)):
    o = db.get(models.Order, order_id)
    if not o: raise HTTPException(404, "Order not found")
    if user.role != "customer" or o.customer_id != user.id: raise HTTPException(403, "Only the customer can reschedule")
    if o.status != "FAILED": raise HTTPException(400, "Only failed deliveries can be rescheduled")
    o.rescheduled_date = data.new_date
    add_event(db, o, "RESCHEDULED", user.id, f"New delivery date: {data.new_date}")
    if o.agent_id: db.get(models.User, o.agent_id).available = True
    o.agent_id = None
    agent = nearest_available_agent(db, o.pickup_lat, o.pickup_lng) if o.pickup_lat is not None and o.pickup_lng is not None else None
    if agent:
        o.agent_id = agent.id
        agent.available = False
    db.commit(); db.refresh(o); notify_status(o, o.customer); return serialize_order(o)

@app.post("/api/agents/location", response_model=schemas.UserOut)
def update_agent_location(data: schemas.AgentLocation, user=Depends(require_roles("agent")), db: Session = Depends(get_db)):
    user.current_lat = data.current_lat; user.current_lng = data.current_lng; user.available = data.available; db.commit(); db.refresh(user); return user

@app.get("/api/agents", response_model=list[schemas.UserOut])
def agents(user=Depends(require_roles("admin")), db: Session = Depends(get_db)):
    return db.query(models.User).filter(models.User.role == "agent").order_by(models.User.name).all()

@app.post("/api/zones", response_model=schemas.ZoneOut)
def create_zone(data: schemas.ZoneCreate, user=Depends(require_roles("admin")), db: Session = Depends(get_db)):
    z = models.Zone(**data.model_dump()); db.add(z); db.commit(); db.refresh(z); return z

@app.get("/api/zones", response_model=list[schemas.ZoneOut])
def zones(user=Depends(get_current_user), db: Session = Depends(get_db)): return db.query(models.Zone).order_by(models.Zone.name).all()

@app.post("/api/rates", response_model=schemas.RateOut)
def create_rate(data: schemas.RateCreate, user=Depends(require_roles("admin")), db: Session = Depends(get_db)):
    if data.order_type.upper() not in {"B2B","B2C"}: raise HTTPException(400,"order_type must be B2B or B2C")
    rate = models.RateCard(**data.model_dump()); rate.order_type = rate.order_type.upper(); db.add(rate); db.commit(); db.refresh(rate); return rate

@app.get("/api/rates", response_model=list[schemas.RateOut])
def rates(user=Depends(require_roles("admin")), db: Session = Depends(get_db)): return db.query(models.RateCard).filter(models.RateCard.active == True).all()

@app.get("/api/admin/stats")
def stats(user=Depends(require_roles("admin")), db: Session = Depends(get_db)):
    rows = db.query(models.Order.status, func.count(models.Order.id)).group_by(models.Order.status).all()
    return {"total_orders": db.query(models.Order).count(), "by_status": {s:c for s,c in rows}, "available_agents": db.query(models.User).filter(models.User.role=="agent", models.User.available==True).count()}

@app.on_event("startup")
def startup_seed():
    db = SessionLocal()
    try:
        if not db.query(models.User).filter(models.User.email == "admin@example.com").first():
            db.add(models.User(name="Admin",email="admin@example.com",password_hash=hash_password("Admin@123"),role="admin",available=False))
        if not db.query(models.User).filter(models.User.email == "customer@example.com").first():
            db.add(models.User(name="Demo Customer",email="customer@example.com",password_hash=hash_password("Customer@123"),role="customer",phone="+910000000000"))
        for i,(name,lat,lng) in enumerate([("Agent North",28.6500,77.2200),("Agent South",28.5800,77.2400),("Agent Central",28.6300,77.2100)],1):
            email=f"agent{i}@example.com"
            if not db.query(models.User).filter(models.User.email==email).first(): db.add(models.User(name=name,email=email,password_hash=hash_password("Agent@123"),role="agent",current_lat=lat,current_lng=lng,available=True))
        db.commit()
        if db.query(models.Zone).count() == 0:
            zones=[models.Zone(name="North",min_lat=28.64,max_lat=28.80,min_lng=77.05,max_lng=77.35),models.Zone(name="Central",min_lat=28.60,max_lat=28.64,min_lng=77.10,max_lng=77.30),models.Zone(name="South",min_lat=28.45,max_lat=28.60,min_lng=77.05,max_lng=77.35)]
            db.add_all(zones); db.commit()
        if db.query(models.RateCard).count() == 0:
            zs={z.name:z for z in db.query(models.Zone).all()}
            for ot in ["B2B","B2C"]:
                for f in zs.values():
                    for t in zs.values():
                        base=40 if f.id==t.id else 70
                        price=18 if ot=="B2B" else 22
                        cod=25 if ot=="B2B" else 35
                        db.add(models.RateCard(order_type=ot,zone_from_id=f.id,zone_to_id=t.id,price_per_kg=price,base_charge=base,cod_surcharge=cod))
            db.commit()
    finally: db.close()

# Optional production serving of a built frontend.
frontend_dist = Path(__file__).resolve().parents[2] / "frontend" / "dist"
if frontend_dist.exists():
    app.mount("/", StaticFiles(directory=str(frontend_dist), html=True), name="frontend")
