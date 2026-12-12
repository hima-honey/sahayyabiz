from flask import Blueprint, request, jsonify, g
from bson import ObjectId

from ..db import get_db, doc_to_json, save_snapshot, utc_now
from ..auth_utils import require_auth, get_optional_user

opportunities_bp = Blueprint("opportunities", __name__, url_prefix="/api/opportunities")


@opportunities_bp.route("", methods=["GET"])
def list_opportunities():
    db = get_db()
    query = {}
    category = request.args.get("category")
    max_budget = request.args.get("max_budget", type=int)
    search = (request.args.get("q") or "").strip().lower()
    home_only = request.args.get("home_based")

    if category and category != "All":
        query["category"] = category
    if home_only == "true":
        query["home_based"] = True
    if max_budget is not None:
        query["startup_cost_min"] = {"$lte": max_budget}

    items = [doc_to_json(doc) for doc in db.opportunities.find(query)]
    if search:
        items = [
            item
            for item in items
            if search in item.get("title", "").lower()
            or search in item.get("summary", "").lower()
            or search in item.get("category", "").lower()
            or any(search in s.lower() for s in item.get("required_skills", []))
        ]

    user = get_optional_user()
    saved_ids = set(str(x) for x in (user.get("saved_opportunities", []) if user else []))
    for item in items:
        item["is_saved"] = item["id"] in saved_ids

    return jsonify({"opportunities": items, "count": len(items)})


@opportunities_bp.route("/<opp_id>/save", methods=["POST"])
@require_auth()
def toggle_save_opportunity(opp_id):
    db = get_db()
    user_id = ObjectId(g.current_user["_id"])
    saved = list(g.current_user.get("saved_opportunities", []))
    if opp_id in saved:
        saved.remove(opp_id)
        is_saved = False
    else:
        saved.append(opp_id)
        is_saved = True
    db.users.update_one({"_id": user_id}, {"$set": {"saved_opportunities": saved}})
    save_snapshot()
    return jsonify({"opportunity_id": opp_id, "is_saved": is_saved, "saved_opportunities": saved})


@opportunities_bp.route("", methods=["POST"])
@require_auth(role="admin")
def create_opportunity():
    data = request.get_json(silent=True) or {}
    title = (data.get("title") or "").strip()
    if not title:
        return jsonify({"error": "Opportunity title is required."}), 400
    doc = {
        "title": title,
        "category": data.get("category") or "Food & Spices",
        "startup_cost_min": int(data.get("startup_cost_min") or 2000),
        "startup_cost_max": int(data.get("startup_cost_max") or 8000),
        "monthly_income_min": int(data.get("monthly_income_min") or 6000),
        "monthly_income_max": int(data.get("monthly_income_max") or 16000),
        "difficulty": data.get("difficulty") or "Beginner Friendly",
        "home_based": bool(data.get("home_based", True)),
        "required_skills": data.get("required_skills") or ["Skill training provided"],
        "demand_level": data.get("demand_level") or "High",
        "summary": data.get("summary") or "",
        "starter_steps": data.get("starter_steps") or ["Start small with local trial orders."],
        "image": data.get("image") or "/images/hero-entrepreneur.png",
        "is_sample": bool(data.get("is_sample", True)),
        "sample_label": data.get("sample_label") or "Admin Added Entry",
        "created_at": utc_now(),
    }
    res = get_db().opportunities.insert_one(doc)
    doc["_id"] = res.inserted_id
    save_snapshot()
    return jsonify({"opportunity": doc_to_json(doc)}), 201


@opportunities_bp.route("/<opp_id>", methods=["DELETE"])
@require_auth(role="admin")
def delete_opportunity(opp_id):
    res = get_db().opportunities.delete_one({"_id": ObjectId(opp_id)})
    save_snapshot()
    return jsonify({"deleted": res.deleted_count > 0})
