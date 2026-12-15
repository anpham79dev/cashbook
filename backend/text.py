"""String helpers shared by crawl.py and api.py."""

import hashlib
import re
import unicodedata
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

TRACKING_PARAMS = {"fbclid", "gclid", "mc_cid", "mc_eid"}


def strip_accents(value: str) -> str:
    """Lowercase and strip accents: "Lập trình Đa luồng" -> "lap trinh da luong"."""
    # NFD does not decompose "đ"
    value = value.lower().replace("đ", "d")
    decomposed = unicodedata.normalize("NFD", value)
    return "".join(c for c in decomposed if not unicodedata.combining(c))


def slugify(title: str, article_id: int) -> str:
    """Append the id so equal titles get different slugs."""
    base = re.sub(r"[^a-z0-9]+", "-", strip_accents(title)).strip("-")
    return f"{base[:200].rstrip('-')}-{article_id}".lstrip("-")


def is_tracking_param(name: str) -> bool:
    name = name.lower()
    return name.startswith("utm_") or name in TRACKING_PARAMS


def normalize_url(url: str) -> str:
    """Drop tracking params, fragment and trailing slash."""
    parts = urlsplit(url.strip())
    query = [
        (key, value)
        for key, value in parse_qsl(parts.query, keep_blank_values=True)
        if not is_tracking_param(key)
    ]
    return urlunsplit(
        (parts.scheme.lower(), parts.netloc.lower(), parts.path.rstrip("/"), urlencode(query), "")
    )


def hash_url(url: str) -> str:
    return hashlib.sha256(normalize_url(url).encode()).hexdigest()
