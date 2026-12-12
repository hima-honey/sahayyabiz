from flask import Blueprint, request, jsonify
from bson import ObjectId

from ..db import get_db, doc_to_json, save_snapshot, utc_now
from ..auth_utils import require_auth, get_optional_user

suppliers_bp = Blueprint("suppliers", __name__, url_prefix="/api/suppliers")


@suppliers_bp.route("", methods=["GET"])
def list_suppliers():
    db = get_db()
    category = request.args.get("category")
    search = (request.args.get("q") or "").strip().lower()
    query = {}
    if category and category != "All":
        query["category"] = category

    suppliers = [doc_to_json(d) for d in db.suppliers.find(query)]
    if search:
        suppliers = [
            s
            for s in suppliers
            if search in s.get("name", "").lower()
            or search in s.get("city", "").lower()
            or any(search in p.lower() for p in s.get("products", []))
        ]

    categories = sorted({d.get("category") for d in db.suppliers.find({}) if d.get("category")})
    return jsonify(
        {
            "suppliers": suppliers,
            "categories": categories,
            "sample_notice": "Sample supplier listings for illustration only — these are not verified real-world vendors.",
        }
    )


@suppliers_bp.route("", methods=["POST"])
@require_auth(role="admin")
def create_supplier():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    if not name:
        return jsonify({"error": "Supplier name is required."}), 400
    doc = {
        "name": name,
        "category": data.get("category") or "Packaging & Containers",
        "city": data.get("city") or "",
        "products": data.get("products") or [],
        "moq": data.get("moq") or "10 units",
        "price_range": data.get("price_range") or "On request",
        "payment_terms": data.get("payment_terms") or "UPI / Cash",
        "delivery_days": data.get("delivery_days") or "3–5 days",
        "contact_note": data.get("contact_note") or "Sample listing added by admin.",
        "is_sample": True,
        "created_at": utc_now(),
    }
    res = get_db().suppliers.insert_one(doc)
    doc["_id"] = res.inserted_id
    save_snapshot()
    return jsonify({"supplier": doc_to_json(doc)}), 201


@suppliers_bp.route("/<sup_id>", methods=["DELETE"])
@require_auth(role="admin")
def delete_supplier(sup_id):
    res = get_db().suppliers.delete_one({"_id": ObjectId(sup_id)})
    save_snapshot()
    return jsonify({"deleted": res.deleted_count > 0})


@suppliers_bp.route("/quote-requests", methods=["POST"])
def create_quote_request():
    data = request.get_json(silent=True) or {}
    supplier_id = data.get("supplier_id")
    item_needed = (data.get("item_needed") or "").strip()
    if not supplier_id or not item_needed:
        return jsonify({"error": "Supplier and requested items are required."}), 400

    user = get_optional_user()
    doc = {
        "user_id": str(user["_id"]) if user else None,
        "guest_key": data.get("guest_key"),
        "requester_name": data.get("requester_name") or (user.get("name") if user else "Guest Entrepreneur"),
        "supplier_id": supplier_id,
        "supplier_name": data.get("supplier_name") or "",
        "item_needed": item_needed,
        "quantity": data.get("quantity") or "",
        "notes": data.get("notes") or "",
        "status": "Sample Request Logged",
        "created_at": utc_now(),
    }
    res = get_db().supplier_quotes.insert_one(doc)
    doc["_id"] = res.inserted_id
    save_snapshot()
    return jsonify({"quote_request": doc_to_json(doc)}), 201
