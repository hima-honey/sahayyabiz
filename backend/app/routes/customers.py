from flask import Blueprint, request, jsonify
from bson import ObjectId

from ..db import get_db, doc_to_json, save_snapshot, utc_now
from ..auth_utils import get_optional_user, require_auth

customers_bp = Blueprint("customers", __name__, url_prefix="/api/customers")


@customers_bp.route("", methods=["GET"])
def list_customers():
    db = get_db()
    listing_type = request.args.get("type")
    category = request.args.get("category")
    search = (request.args.get("q") or "").strip().lower()

    query = {}
    if listing_type and listing_type != "All":
        query["listing_type"] = listing_type
    if category and category != "All":
        query["category"] = category

    listings = [doc_to_json(d) for d in db.customers.find(query).sort("created_at", -1)]
    if search:
        listings = [
            item
            for item in listings
            if search in item.get("title", "").lower()
            or search in item.get("organization", "").lower()
            or search in item.get("location", "").lower()
            or search in item.get("description", "").lower()
        ]
    return jsonify(
        {
            "listings": listings,
            "sample_notice": "Pre-populated leads and sellers are illustrative examples. User-submitted showcase items are stored live in your workspace database.",
        }
    )


@customers_bp.route("", methods=["POST"])
def create_listing():
    data = request.get_json(silent=True) or {}
    title = (data.get("title") or "").strip()
    if not title:
        return jsonify({"error": "Listing title is required."}), 400

    user = get_optional_user()
    doc = {
        "user_id": str(user["_id"]) if user else None,
        "listing_type": data.get("listing_type") or "seller_showcase",
        "title": title,
        "organization": data.get("organization") or (user.get("name") if user else "Local Women's Unit"),
        "location": data.get("location") or (user.get("location") if user else "Local Cluster"),
        "category": data.get("category") or "Food & Spices",
        "quantity_needed": data.get("quantity_needed") or "Small & bulk orders welcome",
        "target_budget": data.get("target_budget") or "On request",
        "description": data.get("description") or "",
        "is_sample": False,
        "created_at": utc_now(),
    }
    res = get_db().customers.insert_one(doc)
    doc["_id"] = res.inserted_id
    save_snapshot()
    return jsonify({"listing": doc_to_json(doc)}), 201


@customers_bp.route("/<listing_id>", methods=["DELETE"])
@require_auth(role="admin")
def delete_listing(listing_id):
    res = get_db().customers.delete_one({"_id": ObjectId(listing_id)})
    save_snapshot()
    return jsonify({"deleted": res.deleted_count > 0})


@customers_bp.route("/inquiries", methods=["POST"])
def create_inquiry():
    data = request.get_json(silent=True) or {}
    listing_id = data.get("listing_id")
    message = (data.get("message") or "").strip()
    if not listing_id or not message:
        return jsonify({"error": "Listing ID and pitch message are required."}), 400

    user = get_optional_user()
    doc = {
        "user_id": str(user["_id"]) if user else None,
        "guest_key": data.get("guest_key"),
        "sender_name": data.get("sender_name") or (user.get("name") if user else "Entrepreneur"),
        "listing_id": listing_id,
        "listing_title": data.get("listing_title") or "",
        "message": message,
        "status": "Inquiry Recorded",
        "created_at": utc_now(),
    }
    res = get_db().customer_inquiries.insert_one(doc)
    doc["_id"] = res.inserted_id
    save_snapshot()
    return jsonify({"inquiry": doc_to_json(doc)}), 201
