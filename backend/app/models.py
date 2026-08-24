from datetime import datetime
from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from .db import Base

class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(120))
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    phone: Mapped[str] = mapped_column(String(30), default="")
    password_hash: Mapped[str] = mapped_column(String(255))
    role: Mapped[str] = mapped_column(String(30), default="customer")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    current_lat: Mapped[float | None] = mapped_column(Float, nullable=True)
    current_lng: Mapped[float | None] = mapped_column(Float, nullable=True)
    available: Mapped[bool] = mapped_column(Boolean, default=False)
    orders = relationship("Order", back_populates="customer", foreign_keys="Order.customer_id")

class Zone(Base):
    __tablename__ = "zones"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(100), unique=True)
    min_lat: Mapped[float] = mapped_column(Float)
    max_lat: Mapped[float] = mapped_column(Float)
    min_lng: Mapped[float] = mapped_column(Float)
    max_lng: Mapped[float] = mapped_column(Float)
    active: Mapped[bool] = mapped_column(Boolean, default=True)

class RateCard(Base):
    __tablename__ = "rate_cards"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    order_type: Mapped[str] = mapped_column(String(10))  # B2B/B2C
    zone_from_id: Mapped[int] = mapped_column(ForeignKey("zones.id"))
    zone_to_id: Mapped[int] = mapped_column(ForeignKey("zones.id"))
    price_per_kg: Mapped[float] = mapped_column(Float)
    base_charge: Mapped[float] = mapped_column(Float, default=0)
    cod_surcharge: Mapped[float] = mapped_column(Float, default=0)
    active: Mapped[bool] = mapped_column(Boolean, default=True)
    zone_from = relationship("Zone", foreign_keys=[zone_from_id])
    zone_to = relationship("Zone", foreign_keys=[zone_to_id])

class Order(Base):
    __tablename__ = "orders"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    tracking_code: Mapped[str] = mapped_column(String(40), unique=True, index=True)
    customer_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    agent_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    pickup_address: Mapped[str] = mapped_column(Text)
    drop_address: Mapped[str] = mapped_column(Text)
    pickup_lat: Mapped[float | None] = mapped_column(Float, nullable=True)
    pickup_lng: Mapped[float | None] = mapped_column(Float, nullable=True)
    drop_lat: Mapped[float | None] = mapped_column(Float, nullable=True)
    drop_lng: Mapped[float | None] = mapped_column(Float, nullable=True)
    pickup_zone_id: Mapped[int | None] = mapped_column(ForeignKey("zones.id"), nullable=True)
    drop_zone_id: Mapped[int | None] = mapped_column(ForeignKey("zones.id"), nullable=True)
    length_cm: Mapped[float] = mapped_column(Float)
    breadth_cm: Mapped[float] = mapped_column(Float)
    height_cm: Mapped[float] = mapped_column(Float)
    actual_weight_kg: Mapped[float] = mapped_column(Float)
    volumetric_weight_kg: Mapped[float] = mapped_column(Float)
    billable_weight_kg: Mapped[float] = mapped_column(Float)
    order_type: Mapped[str] = mapped_column(String(10))
    payment_type: Mapped[str] = mapped_column(String(10))
    charge: Mapped[float] = mapped_column(Float)
    cod_surcharge: Mapped[float] = mapped_column(Float, default=0)
    status: Mapped[str] = mapped_column(String(30), default="PLACED")
    failure_reason: Mapped[str | None] = mapped_column(Text, nullable=True)
    rescheduled_date: Mapped[str | None] = mapped_column(String(30), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    customer = relationship("User", back_populates="orders", foreign_keys=[customer_id])
    agent = relationship("User", foreign_keys=[agent_id])
    pickup_zone = relationship("Zone", foreign_keys=[pickup_zone_id])
    drop_zone = relationship("Zone", foreign_keys=[drop_zone_id])
    tracking_events = relationship("TrackingEvent", back_populates="order", order_by="TrackingEvent.created_at", cascade="all, delete-orphan")

class TrackingEvent(Base):
    __tablename__ = "tracking_events"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    order_id: Mapped[int] = mapped_column(ForeignKey("orders.id"))
    status: Mapped[str] = mapped_column(String(30))
    actor_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    note: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    order = relationship("Order", back_populates="tracking_events")
    actor = relationship("User", foreign_keys=[actor_id])
