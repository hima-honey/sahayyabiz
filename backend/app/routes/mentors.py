from flask import Blueprint, request, jsonify
from bson import ObjectId

from ..db import get_db, doc_to_json, save_snapshot, utc_now
from ..auth_utils import get_optional_user, require_auth

mentors_bp = Blueprint("mentors", __name__, url_prefix="/api/mentors")


@mentors_bp.route("", methods=["GET"])
def list_mentors():
    db = get_db()
    domain = request.args.get("domain")
    language = request.args.get("language")
    query = {}
    if domain and domain != "All":
        query["domain"] = domain

    mentors = [doc_to_json(d) for d in db.mentors.find(query)]
    if language and language != "All":
        mentors = [m for m in mentors if language in m.get("languages", [])]

    return jsonify(
        {
            "mentors": mentors,
            "sample_notice": "Sample mentor profiles provided for demonstration. Bookings are stored in your local/MongoDB database.",
        }
    )


@mentors_bp.route("", methods=["POST"])
@require_auth(role="admin")
def create_mentor():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    if not name:
        return jsonify({"error": "Mentor name is required."}), 400
    doc = {
        "name": name,
        "role": data.get("role") or "Enterprise Coach",
        "domain": data.get("domain") or "Finance & Schemes",
        "experience_years": int(data.get("experience_years") or 5),
        "languages": data.get("languages") or ["English", "Hindi"],
        "availability": data.get("availability") or "Sat • 11:00 AM – 1:00 PM",
        "bio": data.get("bio") or "",
        "topics": data.get("topics") or ["Business basics"],
        "is_sample": True,
        "created_at": utc_now(),
    }
    res = get_db().mentors.insert_one(doc)
    doc["_id"] = res.inserted_id
    save_snapshot()
    return jsonify({"mentor": doc_to_json(doc)}), 201


@mentors_bp.route("/<mentor_id>", methods=["DELETE"])
@require_auth(role="admin")
def delete_mentor(mentor_id):
    res = get_db().mentors.delete_one({"_id": ObjectId(mentor_id)})
    save_snapshot()
    return jsonify({"deleted": res.deleted_count > 0})


@mentors_bp.route("/book", methods=["POST"])
def book_mentor():
    data = request.get_json(silent=True) or {}
    mentor_id = data.get("mentor_id")
    question = (data.get("question") or "").strip()
    if not mentor_id or not question:
        return jsonify({"error": "Mentor and question/topic are required."}), 400

    user = get_optional_user()
    doc = {
        "user_id": str(user["_id"]) if user else None,
        "guest_key": data.get("guest_key"),
        "requester_name": data.get("requester_name") or (user.get("name") if user else "Entrepreneur"),
        "mentor_id": mentor_id,
        "mentor_name": data.get("mentor_name") or "",
        "preferred_slot": data.get("preferred_slot") or "Next available slot",
        "preferred_language": data.get("preferred_language") or "Hindi / English",
        "question": question,
        "status": "Requested (Demo Queue)",
        "created_at": utc_now(),
    }
    res = get_db().mentor_requests.insert_one(doc)
    doc["_id"] = res.inserted_id
    save_snapshot()
    return jsonify({"booking": doc_to_json(doc)}), 201
