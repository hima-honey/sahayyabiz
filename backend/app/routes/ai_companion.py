from flask import Blueprint, request, jsonify
from bson import ObjectId

from ..db import get_db, doc_to_json, save_snapshot, utc_now
from ..auth_utils import get_optional_user
from ..ai_service import generate_ai_reply

ai_bp = Blueprint("ai", __name__, url_prefix="/api/ai")


@ai_bp.route("/chat", methods=["POST"])
def chat():
    data = request.get_json(silent=True) or {}
    message = (data.get("message") or "").strip()
    if not message:
        return jsonify({"error": "Please speak or type a message for Sahaya."}), 400

    language = data.get("language") or "en-IN"
    session_id = data.get("session_id") or "guest-session"
    previous_interaction_id = data.get("previous_interaction_id")

    user = get_optional_user()
    context = data.get("context") or {}
    if user:
        context.setdefault("location", user.get("location"))
        context.setdefault("skill", user.get("primary_skill"))

    ai_result = generate_ai_reply(
        message=message,
        language=language,
        previous_interaction_id=previous_interaction_id,
        context=context,
    )

    db = get_db()
    record = {
        "user_id": str(user["_id"]) if user else None,
        "session_id": session_id,
        "language": language,
        "user_message": message,
        "assistant_reply": ai_result["reply"],
        "actions": ai_result.get("actions", []),
        "provider": ai_result.get("provider"),
        "model": ai_result.get("model"),
        "interaction_id": ai_result.get("interaction_id"),
        "created_at": utc_now(),
    }
    res = db.ai_conversations.insert_one(record)
    record["_id"] = res.inserted_id
    save_snapshot()

    return jsonify(
        {
            "id": str(res.inserted_id),
            "reply": ai_result["reply"],
            "actions": ai_result.get("actions", []),
            "provider": ai_result.get("provider"),
            "model": ai_result.get("model"),
            "interaction_id": ai_result.get("interaction_id"),
        }
    )


@ai_bp.route("/history", methods=["GET"])
def history():
    db = get_db()
    user = get_optional_user()
    session_id = request.args.get("session_id")
    query = {}
    if user:
        query = {"$or": [{"user_id": str(user["_id"])}, {"session_id": session_id}]} if session_id else {"user_id": str(user["_id"])}
    elif session_id:
        query = {"session_id": session_id}
    else:
        return jsonify({"messages": []})

    docs = list(db.ai_conversations.find(query).sort("created_at", 1).limit(50))
    return jsonify({"messages": [doc_to_json(d) for d in docs]})


@ai_bp.route("/history", methods=["DELETE"])
def clear_history():
    db = get_db()
    user = get_optional_user()
    session_id = request.args.get("session_id")
    if user:
        db.ai_conversations.delete_many({"user_id": str(user["_id"])})
    elif session_id:
        db.ai_conversations.delete_many({"session_id": session_id})
    save_snapshot()
    return jsonify({"cleared": True})
