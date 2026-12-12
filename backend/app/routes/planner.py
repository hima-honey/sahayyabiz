from flask import Blueprint, request, jsonify, g
from bson import ObjectId

from ..db import get_db, doc_to_json, save_snapshot, utc_now
from ..auth_utils import require_auth, get_optional_user
from ..ai_service import generate_structured_business_plan

planner_bp = Blueprint("planner", __name__, url_prefix="/api/plans")


@planner_bp.route("/generate", methods=["POST"])
def generate_plan_preview():
    data = request.get_json(silent=True) or {}
    plan = generate_structured_business_plan(data)
    return jsonify({"generated": plan})


@planner_bp.route("", methods=["GET"])
def list_plans():
    db = get_db()
    user = get_optional_user()
    guest_key = request.args.get("guest_key")
    if user:
        docs = list(db.business_plans.find({"user_id": str(user["_id"])}).sort("created_at", -1))
    elif guest_key:
        docs = list(db.business_plans.find({"guest_key": guest_key}).sort("created_at", -1))
    else:
        docs = []
    return jsonify({"plans": [doc_to_json(d) for d in docs]})


@planner_bp.route("", methods=["POST"])
def create_plan():
    data = request.get_json(silent=True) or {}
    business_name = (data.get("business_name") or "").strip()
    if not business_name:
        return jsonify({"error": "Business name is required."}), 400

    user = get_optional_user()
    generated = data.get("generated") or generate_structured_business_plan(data)

    doc = {
        "user_id": str(user["_id"]) if user else None,
        "guest_key": data.get("guest_key"),
        "business_name": business_name,
        "category": data.get("category") or "Food & Spices",
        "startup_budget": float(data.get("startup_budget") or 5000),
        "location": data.get("location") or "",
        "skills": data.get("skills") or "",
        "status": data.get("status") or "Active Draft",
        "executive_summary": generated.get("executive_summary", ""),
        "target_customers": generated.get("target_customers", []),
        "equipment_checklist": generated.get("equipment_checklist", []),
        "weekly_roadmap": generated.get("weekly_roadmap", []),
        "estimated_monthly_revenue": generated.get("estimated_monthly_revenue", 0),
        "estimated_monthly_profit": generated.get("estimated_monthly_profit", 0),
        "breakeven_months": generated.get("breakeven_months", 2),
        "risk_mitigation": generated.get("risk_mitigation", []),
        "created_at": utc_now(),
    }
    res = get_db().business_plans.insert_one(doc)
    doc["_id"] = res.inserted_id
    save_snapshot()
    return jsonify({"plan": doc_to_json(doc)}), 201


@planner_bp.route("/<plan_id>", methods=["DELETE"])
def delete_plan(plan_id):
    db = get_db()
    user = get_optional_user()
    guest_key = request.args.get("guest_key")
    query = {"_id": ObjectId(plan_id)}
    if user and user.get("role") != "admin":
        query["user_id"] = str(user["_id"])
    elif not user and guest_key:
        query["guest_key"] = guest_key
    elif not user:
        return jsonify({"error": "Authorization required."}), 401

    res = db.business_plans.delete_one(query)
    save_snapshot()
    return jsonify({"deleted": res.deleted_count > 0})
