from datetime import datetime
from pydantic import BaseModel, ConfigDict, EmailStr, Field

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    phone: str = ""
    password: str = Field(min_length=6)

class Login(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int; name: str; email: EmailStr; phone: str; role: str; available: bool
    current_lat: float | None = None; current_lng: float | None = None

class TokenOut(BaseModel):
    access_token: str; token_type: str = "bearer"; user: UserOut

class ZoneCreate(BaseModel):
    name: str
    min_lat: float; max_lat: float; min_lng: float; max_lng: float

class ZoneOut(ZoneCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int; active: bool

class RateCreate(BaseModel):
    order_type: str
    zone_from_id: int; zone_to_id: int
    price_per_kg: float = Field(gt=0)
    base_charge: float = Field(default=0, ge=0)
    cod_surcharge: float = Field(default=0, ge=0)

class RateOut(RateCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int; active: bool

class OrderCreate(BaseModel):
    pickup_address: str
    drop_address: str
    pickup_lat: float | None = None; pickup_lng: float | None = None
    drop_lat: float | None = None; drop_lng: float | None = None
    length_cm: float = Field(gt=0)
    breadth_cm: float = Field(gt=0)
    height_cm: float = Field(gt=0)
    actual_weight_kg: float = Field(gt=0)
    order_type: str
    payment_type: str
    customer_id: int | None = None

class QuoteOut(BaseModel):
    pickup_zone: ZoneOut; drop_zone: ZoneOut
    volumetric_weight_kg: float; billable_weight_kg: float
    base_charge: float; weight_charge: float; cod_surcharge: float; total_charge: float

class TrackingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    status: str; note: str | None; created_at: datetime; actor_id: int | None

class OrderOut(BaseModel):
    id: int; tracking_code: str; customer_id: int; agent_id: int | None
    pickup_address: str; drop_address: str; pickup_zone: str | None; drop_zone: str | None
    actual_weight_kg: float; volumetric_weight_kg: float; billable_weight_kg: float
    order_type: str; payment_type: str; charge: float; cod_surcharge: float
    status: str; failure_reason: str | None; rescheduled_date: str | None; created_at: datetime
    tracking: list[TrackingOut] = []

class StatusUpdate(BaseModel):
    status: str
    note: str | None = None
    failure_reason: str | None = None

class Reschedule(BaseModel):
    new_date: str

class AgentLocation(BaseModel):
    current_lat: float; current_lng: float; available: bool = True

class AssignAgent(BaseModel):
    agent_id: int
