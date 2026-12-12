from flask import Blueprint, request, jsonify
from bson import ObjectId

from ..db import get_db, doc_to_json, save_snapshot, utc_now
from ..auth_utils import get_optional_user

pricing_bp = Blueprint("pricing", __name__, url_prefix="/api/pricing")


def _compute_pricing(data: dict) -> dict:
    batch_units = max(1, int(data.get("batch_units") or 1))
    ingredients = data.get("materials") or []
    materials_total = sum(float(item.get("cost") or 0) for item in ingredients)
    packaging_total = float(data.get("packaging_cost") or 0)
    transport_total = float(data.get("transport_cost") or 0)
    overhead_total = float(data.get("overhead_cost") or 0)
    labour_hours = float(data.get("labour_hours") or 0)
    hourly_wage = float(data.get("hourly_wage") or 80)
    labour_total = labour_hours * hourly_wage
    margin_pct = max(0.0, min(200.0, float(data.get("profit_margin_pct") or 30)))
    wastage_pct = max(0.0, min(50.0, float(data.get("wastage_pct") or 5)))

    direct_cost = materials_total + packaging_total + transport_total + overhead_total + labour_total
    wastage_buffer = direct_cost * (wastage_pct / 100.0)
    total_batch_cost = direct_cost + wastage_buffer
    unit_cost = total_batch_cost / batch_units

    retail_unit_price = unit_cost * (1 + margin_pct / 100.0)
    wholesale_margin_pct = max(12.0, margin_pct * 0.6)
    wholesale_unit_price = unit_cost * (1 + wholesale_margin_pct / 100.0)
    profit_per_unit = retail_unit_price - unit_cost

    monthly_units_est = max(1, int(data.get("monthly_units_est") or batch_units * 10))
    projected_monthly_profit = profit_per_unit * monthly_units_est
    projected_monthly_revenue = retail_unit_price * monthly_units_est

    return {
        "batch_units": batch_units,
        "materials_total": round(materials_total, 2),
        "packaging_total": round(packaging_total, 2),
        "transport_total": round(transport_total, 2),
        "overhead_total": round(overhead_total, 2),
        "labour_total": round(labour_total, 2),
        "wastage_buffer": round(wastage_buffer, 2),
        "total_batch_cost": round(total_batch_cost, 2),
        "unit_cost": round(unit_cost, 2),
        "retail_unit_price": round(retail_unit_price, 2),
        "wholesale_unit_price": round(wholesale_unit_price, 2),
        "profit_per_unit": round(profit_per_unit, 2),
        "profit_margin_pct": margin_pct,
        "monthly_units_est": monthly_units_est,
        "projected_monthly_revenue": round(projected_monthly_revenue, 2),
        "projected_monthly_profit": round(projected_monthly_profit, 2),
    }


@pricing_bp.route("/calculate", methods=["POST"])
def calculate():
    data = request.get_json(silent=True) or {}
    result = _compute_pricing(data)
    return jsonify({"calculation": result})


@pricing_bp.route("/saved", methods=["GET"])
def list_saved_pricing():
    db = get_db()
    user = get_optional_user()
    guest_key = request.args.get("guest_key")
    if user:
        docs = list(db.pricing_calculations.find({"user_id": str(user["_id"])}).sort("created_at", -1))
    elif guest_key:
        docs = list(db.pricing_calculations.find({"guest_key": guest_key}).sort("created_at", -1))
    else:
        docs = []
    return jsonify({"items": [doc_to_json(d) for d in docs]})


@pricing_bp.route("/saved", methods=["POST"])
def save_pricing():
    data = request.get_json(silent=True) or {}
    product_name = (data.get("product_name") or "").strip()
    if not product_name:
        return jsonify({"error": "Product name is required to save pricing."}), 400
    user = get_optional_user()
    result = _compute_pricing(data)
    doc = {
        "user_id": str(user["_id"]) if user else None,
        "guest_key": data.get("guest_key"),
        "product_name": product_name,
        "unit_label": data.get("unit_label") or "unit",
        "materials": data.get("materials") or [],
        "result": result,
        "created_at": utc_now(),
    }
    res = get_db().pricing_calculations.insert_one(doc)
    doc["_id"] = res.inserted_id
    save_snapshot()
    return jsonify({"item": doc_to_json(doc)}), 201


@pricing_bp.route("/saved/<calc_id>", methods=["DELETE"])
def delete_saved_pricing(calc_id):
    db = get_db()
    res = db.pricing_calculations.delete_one({"_id": ObjectId(calc_id)})
    save_snapshot()
    return jsonify({"deleted": res.deleted_count > 0})
