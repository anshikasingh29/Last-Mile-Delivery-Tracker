from types import SimpleNamespace
from app.services import haversine_km

def test_haversine_zero():
    assert haversine_km(28.6,77.2,28.6,77.2) == 0

def test_haversine_positive():
    assert haversine_km(28.6,77.2,28.61,77.21) > 0

def test_volumetric_formula():
    d=SimpleNamespace(length_cm=20,breadth_cm=20,height_cm=20,actual_weight_kg=1)
    volumetric=(d.length_cm*d.breadth_cm*d.height_cm)/5000
    assert volumetric == 1.6
