import sys
import os
import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from app import create_app


@pytest.fixture
def client():
    app = create_app(force_mock_db=True)
    app.config["TESTING"] = True
    with app.test_client() as client:
        yield client


def test_health(client):
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.get_json()
    assert data["status"] == "ok"


def test_opportunities_and_demand(client):
    res = client.get("/api/opportunities")
    assert res.status_code == 200
    opps = res.get_json()["opportunities"]
    assert len(opps) >= 8

    res = client.get("/api/demand")
    assert res.status_code == 200
    assert len(res.get_json()["signals"]) >= 6


def test_auth_demo_and_dashboards(client):
    demo_res = client.post("/api/auth/demo", json={"role": "entrepreneur"})
    assert demo_res.status_code == 200
    token = demo_res.get_json()["token"]
    headers = {"Authorization": f"Bearer {token}"}

    user_dash = client.get("/api/dashboard/user", headers=headers)
    assert user_dash.status_code == 200

    # Entrepreneur should not access admin dashboard
    forbidden = client.get("/api/dashboard/admin", headers=headers)
    assert forbidden.status_code == 403

    admin_res = client.post("/api/auth/demo", json={"role": "admin"})
    assert admin_res.status_code == 200
    admin_headers = {"Authorization": f"Bearer {admin_res.get_json()['token']}"}
    admin_dash = client.get("/api/dashboard/admin", headers=admin_headers)
    assert admin_dash.status_code == 200
    assert "metrics" in admin_dash.get_json()


def test_pricing_planner_and_ai(client):
    calc = client.post(
        "/api/pricing/calculate",
        json={
            "batch_units": 20,
            "materials": [{"name": "Mangoes", "cost": 600}, {"name": "Oil & Spices", "cost": 400}],
            "packaging_cost": 300,
            "transport_cost": 100,
            "overhead_cost": 100,
            "labour_hours": 5,
            "hourly_wage": 80,
            "profit_margin_pct": 30,
        },
    )
    assert calc.status_code == 200
    c = calc.get_json()["calculation"]
    assert c["retail_unit_price"] > c["unit_cost"]

    plan = client.post(
        "/api/plans",
        json={
            "guest_key": "test-guest",
            "business_name": "Lakshmi Spice Jars",
            "category": "Food & Spices",
            "startup_budget": 4500,
            "location": "Warangal",
        },
    )
    assert plan.status_code == 201
    assert plan.get_json()["plan"]["business_name"] == "Lakshmi Spice Jars"

    ai = client.post(
        "/api/ai/chat",
        json={"message": "I know tailoring and have 3000 rupees", "session_id": "test-s1"},
    )
    assert ai.status_code == 200
    assert len(ai.get_json()["reply"]) > 20
