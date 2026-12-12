from flask import Blueprint, request, jsonify, g
from bson import ObjectId

from ..db import get_db, doc_to_json, save_snapshot, utc_now
from ..auth_utils import hash_password, verify_password, create_token, require_auth

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


def _safe_user(user):
    data = doc_to_json(user)
    data.pop("password_hash", None)
    return data


@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    phone = (data.get("phone") or "").strip()
    password = data.get("password") or ""

    if not name or not password or (not email and not phone):
        return jsonify({"error": "Name, password, and email or phone number are required."}), 400
    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters."}), 400

    db = get_db()
    if email and db.users.find_one({"email": email}):
        return jsonify({"error": "An account with this email already exists."}), 409
    if phone and db.users.find_one({"phone": phone}):
        return jsonify({"error": "An account with this phone number already exists."}), 409

    user_doc = {
        "name": name,
        "email": email,
        "phone": phone,
        "password_hash": hash_password(password),
        "role": "entrepreneur",
        "location": (data.get("location") or "").strip(),
        "preferred_language": data.get("preferred_language") or "en-IN",
        "primary_skill": (data.get("primary_skill") or "").strip(),
        "household_context": (data.get("household_context") or "").strip(),
        "saved_opportunities": [],
        "is_sample": False,
        "created_at": utc_now(),
    }
    res = db.users.insert_one(user_doc)
    user_doc["_id"] = res.inserted_id
    save_snapshot()
    token = create_token(user_doc)
    return jsonify({"token": token, "user": _safe_user(user_doc)}), 201


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}
    identifier = (data.get("identifier") or data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not identifier or not password:
        return jsonify({"error": "Email/phone and password are required."}), 400

    db = get_db()
    user = db.users.find_one({"$or": [{"email": identifier}, {"phone": identifier}]})
    if not user or not verify_password(password, user.get("password_hash", "")):
        return jsonify({"error": "Invalid credentials. Please check and try again."}), 401

    token = create_token(user)
    return jsonify({"token": token, "user": _safe_user(user)})


@auth_bp.route("/demo", methods=["POST"])
def demo_login():
    data = request.get_json(silent=True) or {}
    role = data.get("role", "entrepreneur")
    email = "admin.demo@sahayabiz.example" if role == "admin" else "anita.demo@sahayabiz.example"
    db = get_db()
    user = db.users.find_one({"email": email})
    if not user:
        return jsonify({"error": "Demo account not found."}), 404
    token = create_token(user)
    return jsonify({"token": token, "user": _safe_user(user)})


@auth_bp.route("/me", methods=["GET"])
@require_auth()
def me():
    return jsonify({"user": _safe_user(g.current_user)})


@auth_bp.route("/me", methods=["PUT"])
@require_auth()
def update_profile():
    data = request.get_json(silent=True) or {}
    allowed = ["name", "location", "preferred_language", "primary_skill", "household_context"]
    updates = {k: data[k] for k in allowed if k in data}
    if not updates:
        return jsonify({"error": "No valid profile fields provided."}), 400
    db = get_db()
    db.users.update_one({"_id": ObjectId(g.current_user["_id"])}, {"$set": updates})
    updated = db.users.find_one({"_id": ObjectId(g.current_user["_id"])})
    save_snapshot()
    return jsonify({"user": _safe_user(updated)})
