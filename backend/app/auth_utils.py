from datetime import datetime, timedelta, timezone
from functools import wraps
from flask import request, jsonify, g
import jwt
from werkzeug.security import generate_password_hash, check_password_hash

from .config import Config
from .db import get_db


def hash_password(password: str) -> str:
    return generate_password_hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    return check_password_hash(password_hash, password)


def create_token(user: dict) -> str:
    payload = {
        "sub": str(user["_id"]),
        "email": user.get("email", ""),
        "role": user.get("role", "entrepreneur"),
        "name": user.get("name", ""),
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
    }
    return jwt.encode(payload, Config.SECRET_KEY, algorithm="HS256")


def decode_token(token: str):
    return jwt.decode(token, Config.SECRET_KEY, algorithms=["HS256"])


def get_optional_user():
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        return None
    token = auth_header.split(" ", 1)[1].strip()
    if not token:
        return None
    try:
        payload = decode_token(token)
        from bson import ObjectId

        db = get_db()
        user = db.users.find_one({"_id": ObjectId(payload["sub"])})
        return user
    except Exception:
        return None


def require_auth(role: str | None = None):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            user = get_optional_user()
            if not user:
                return jsonify({"error": "Authentication required. Please sign in."}), 401
            if role and user.get("role") != role:
                return jsonify({"error": "Admin access required."}), 403
            g.current_user = user
            return fn(*args, **kwargs)

        return wrapper

    return decorator
