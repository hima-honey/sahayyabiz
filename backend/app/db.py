import json
import os
import threading
from datetime import datetime, timezone
from bson import ObjectId
import pymongo
import mongomock

from .config import Config

_client = None
_db = None
_using_mock = False
_snapshot_lock = threading.Lock()


def _serialize_doc(doc):
    if isinstance(doc, dict):
        return {k: _serialize_doc(v) for k, v in doc.items()}
    if isinstance(doc, list):
        return [_serialize_doc(v) for v in doc]
    if isinstance(doc, ObjectId):
        return {"$oid": str(doc)}
    if isinstance(doc, datetime):
        return {"$date": doc.isoformat()}
    return doc


def _deserialize_doc(doc):
    if isinstance(doc, dict):
        if "$oid" in doc and len(doc) == 1:
            return ObjectId(doc["$oid"])
        if "$date" in doc and len(doc) == 1:
            return datetime.fromisoformat(doc["$date"])
        return {k: _deserialize_doc(v) for k, v in doc.items()}
    if isinstance(doc, list):
        return [_deserialize_doc(v) for v in doc]
    return doc


def init_db(force_mock: bool = False):
    """Initialize MongoDB connection via PyMongo, falling back to mongomock when MongoDB is unavailable."""
    global _client, _db, _using_mock
    if _db is not None:
        return _db

    if not force_mock:
        try:
            client = pymongo.MongoClient(Config.MONGO_URI, serverSelectionTimeoutMS=1500)
            client.admin.command("ping")
            _client = client
            _db = client[Config.MONGO_DB_NAME]
            _using_mock = False
            print(f"[SahayaBiz DB] Connected to MongoDB at {Config.MONGO_URI}")
            return _db
        except Exception as exc:
            print(
                f"[SahayaBiz DB] MongoDB unavailable ({exc}). Using mongomock with JSON persistence."
            )

    _client = mongomock.MongoClient()
    _db = _client[Config.MONGO_DB_NAME]
    _using_mock = True
    _load_snapshot()
    return _db


def get_db():
    if _db is None:
        return init_db()
    return _db


def is_mock_db() -> bool:
    return _using_mock


def _load_snapshot():
    if not _using_mock:
        return
    path = Config.LOCAL_SNAPSHOT_PATH
    if not os.path.exists(path):
        return
    try:
        with open(path, "r", encoding="utf-8") as fh:
            raw = json.load(fh)
        for coll_name, docs in raw.items():
            if docs:
                _db[coll_name].insert_many([_deserialize_doc(d) for d in docs])
    except Exception as exc:
        print(f"[SahayaBiz DB] Could not load snapshot: {exc}")


def save_snapshot():
    """Persist mongomock collections to JSON so local restarts retain user changes."""
    if not _using_mock or _db is None:
        return
    with _snapshot_lock:
        path = Config.LOCAL_SNAPSHOT_PATH
        os.makedirs(os.path.dirname(path), exist_ok=True)
        payload = {}
        for coll_name in _db.list_collection_names():
            payload[coll_name] = [_serialize_doc(doc) for doc in _db[coll_name].find({})]
        with open(path, "w", encoding="utf-8") as fh:
            json.dump(payload, fh, indent=2)


def doc_to_json(doc):
    """Convert MongoDB document ObjectIds/datetimes into JSON-safe types."""
    if doc is None:
        return None
    out = {}
    for k, v in doc.items():
        if k == "_id":
            out["id"] = str(v)
        elif isinstance(v, ObjectId):
            out[k] = str(v)
        elif isinstance(v, datetime):
            out[k] = v.isoformat()
        elif isinstance(v, list):
            out[k] = [doc_to_json(item) if isinstance(item, dict) else (str(item) if isinstance(item, ObjectId) else item) for item in v]
        elif isinstance(v, dict):
            out[k] = doc_to_json(v)
        else:
            out[k] = v
    return out


def utc_now():
    return datetime.now(timezone.utc)
