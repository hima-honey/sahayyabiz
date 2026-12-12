from flask import Blueprint, request, jsonify
from bson import ObjectId

from ..db import get_db, doc_to_json, save_snapshot, utc_now
from ..auth_utils import require_auth

support_bp = Blueprint("support", __name__, url_prefix="/api/support")


@support_bp.route("/schemes", methods=["GET"])
def list_schemes():
    db = get_db()
    stage = request.args.get("stage")
    category = request.args.get("category")
    search = (request.args.get("q") or "").strip().lower()

    query = {}
    if category and category != "All":
        query["category"] = category

    schemes = [doc_to_json(d) for d in db.support_schemes.find(query)]
    if stage and stage != "All":
        schemes = [s for s in schemes if stage in s.get("stage_fit", [])]
    if search:
        schemes = [
            s
            for s in schemes
            if search in s.get("name", "").lower()
            or search in s.get("benefit_summary", "").lower()
            or search in s.get("provider", "").lower()
        ]
    return jsonify({"schemes": schemes})


@support_bp.route("/schemes", methods=["POST"])
@require_auth(role="admin")
def create_scheme():
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    if not name:
        return jsonify({"error": "Scheme name is required."}), 400
    doc = {
        "name": name,
        "provider": data.get("provider") or "Public / NGO Program",
        "category": data.get("category") or "Micro-Loan",
        "benefit_summary": data.get("benefit_summary") or "",
        "max_amount": int(data.get("max_amount") or 50000),
        "eligibility": data.get("eligibility") or [],
        "documents": data.get("documents") or ["Aadhaar Card", "Bank Passbook"],
        "stage_fit": data.get("stage_fit") or ["Idea Stage", "Starting Out"],
        "official_reference": data.get("official_reference") or "",
        "women_priority": bool(data.get("women_priority", True)),
        "created_at": utc_now(),
    }
    res = get_db().support_schemes.insert_one(doc)
    doc["_id"] = res.inserted_id
    save_snapshot()
    return jsonify({"scheme": doc_to_json(doc)}), 201


@support_bp.route("/schemes/<scheme_id>", methods=["DELETE"])
@require_auth(role="admin")
def delete_scheme(scheme_id):
    res = get_db().support_schemes.delete_one({"_id": ObjectId(scheme_id)})
    save_snapshot()
    return jsonify({"deleted": res.deleted_count > 0})


@support_bp.route("/eligibility-check", methods=["POST"])
def check_eligibility():
    data = request.get_json(silent=True) or {}
    stage = data.get("stage", "Idea Stage")
    sector = data.get("sector", "General")
    in_shg = bool(data.get("in_shg", False))
    has_aadhaar_bank = bool(data.get("has_aadhaar_bank", True))

    schemes = [doc_to_json(d) for d in get_db().support_schemes.find({})]
    recommended = []
    for s in schemes:
        score = 0
        reasons = []
        if stage in s.get("stage_fit", []):
            score += 2
            reasons.append(f"Fits {stage}")
        if "SHG" in s.get("name", "") and in_shg:
            score += 3
            reasons.append("Strong match for active SHG members")
        if sector == "Food & Spices" and "PMFME" in s.get("name", ""):
            score += 3
            reasons.append("Tailored for micro food-processing units")
        if "Mudra" in s.get("name", "") and stage in ("Idea Stage", "Starting Out"):
            score += 2
            reasons.append("Collateral-free micro-capital path")
        if has_aadhaar_bank:
            score += 1
            reasons.append("Core KYC readiness met")
        if score >= 2:
            s["match_score"] = score
            s["match_reasons"] = reasons
            recommended.append(s)

    recommended.sort(key=lambda x: x["match_score"], reverse=True)
    return jsonify({"recommended": recommended})
