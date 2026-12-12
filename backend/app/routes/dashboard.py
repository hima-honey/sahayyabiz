from flask import Blueprint, jsonify, g, request
from bson import ObjectId

from ..db import get_db, doc_to_json
from ..auth_utils import require_auth

dashboard_bp = Blueprint("dashboard", __name__, url_prefix="/api/dashboard")


@dashboard_bp.route("/user", methods=["GET"])
@require_auth()
def user_dashboard():
    db = get_db()
    user = g.current_user
    uid = str(user["_id"])

    saved_ids = user.get("saved_opportunities", [])
    saved_opps = []
    for oid in saved_ids:
        try:
            doc = db.opportunities.find_one({"_id": ObjectId(oid)})
            if doc:
                saved_opps.append(doc_to_json(doc))
        except Exception:
            pass

    plans = [doc_to_json(d) for d in db.business_plans.find({"user_id": uid}).sort("created_at", -1)]
    pricing = [doc_to_json(d) for d in db.pricing_calculations.find({"user_id": uid}).sort("created_at", -1)]
    quotes = [doc_to_json(d) for d in db.supplier_quotes.find({"user_id": uid}).sort("created_at", -1)]
    mentor_bookings = [doc_to_json(d) for d in db.mentor_requests.find({"user_id": uid}).sort("created_at", -1)]
    inquiries = [doc_to_json(d) for d in db.customer_inquiries.find({"user_id": uid}).sort("created_at", -1)]
    ai_count = db.ai_conversations.count_documents({"user_id": uid})

    return jsonify(
        {
            "saved_opportunities": saved_opps,
            "business_plans": plans,
            "pricing_calculations": pricing,
            "supplier_quotes": quotes,
            "mentor_bookings": mentor_bookings,
            "customer_inquiries": inquiries,
            "stats": {
                "saved_opportunities_count": len(saved_opps),
                "plans_count": len(plans),
                "pricing_count": len(pricing),
                "mentor_bookings_count": len(mentor_bookings),
                "ai_messages_count": ai_count,
            },
        }
    )


@dashboard_bp.route("/admin", methods=["GET"])
@require_auth(role="admin")
def admin_dashboard():
    db = get_db()
    users = []
    for u in db.users.find({}).sort("created_at", -1).limit(20):
        item = doc_to_json(u)
        item.pop("password_hash", None)
        users.append(item)

    recent_plans = [doc_to_json(d) for d in db.business_plans.find({}).sort("created_at", -1).limit(10)]
    recent_bookings = [doc_to_json(d) for d in db.mentor_requests.find({}).sort("created_at", -1).limit(10)]
    recent_quotes = [doc_to_json(d) for d in db.supplier_quotes.find({}).sort("created_at", -1).limit(10)]

    metrics = {
        "total_users": db.users.count_documents({}),
        "total_opportunities": db.opportunities.count_documents({}),
        "total_plans": db.business_plans.count_documents({}),
        "total_pricing_calcs": db.pricing_calculations.count_documents({}),
        "total_suppliers": db.suppliers.count_documents({}),
        "total_mentors": db.mentors.count_documents({}),
        "total_schemes": db.support_schemes.count_documents({}),
        "total_ai_turns": db.ai_conversations.count_documents({}),
        "total_mentor_bookings": db.mentor_requests.count_documents({}),
        "total_customer_listings": db.customers.count_documents({}),
    }

    return jsonify(
        {
            "metrics": metrics,
            "users": users,
            "recent_plans": recent_plans,
            "recent_bookings": recent_bookings,
            "recent_quotes": recent_quotes,
        }
    )
