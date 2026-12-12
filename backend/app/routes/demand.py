from flask import Blueprint, request, jsonify
from ..db import get_db, doc_to_json

demand_bp = Blueprint("demand", __name__, url_prefix="/api/demand")


@demand_bp.route("", methods=["GET"])
def list_demand_signals():
    db = get_db()
    category = request.args.get("category")
    state = request.args.get("state")
    search = (request.args.get("q") or "").strip().lower()

    query = {}
    if category and category != "All":
        query["category"] = category
    if state and state != "All":
        query["state"] = state

    signals = [doc_to_json(d) for d in db.demand_signals.find(query).sort("demand_score", -1)]
    if search:
        signals = [
            s
            for s in signals
            if search in s.get("product", "").lower()
            or search in s.get("district", "").lower()
            or search in s.get("state", "").lower()
            or search in s.get("underserved_gap", "").lower()
        ]

    all_docs = list(db.demand_signals.find({}))
    states = sorted({d.get("state") for d in all_docs if d.get("state")})
    categories = sorted({d.get("category") for d in all_docs if d.get("category")})

    return jsonify(
        {
            "signals": signals,
            "states": states,
            "categories": categories,
            "sample_notice": "Illustrative sample market signals for demonstration. Always validate demand in your local haat/town.",
        }
    )
