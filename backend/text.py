"""Xử lý chuỗi dùng chung cho crawl.py và api.py."""

import hashlib
import re
import unicodedata
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

TRACKING_PARAMS = {"fbclid", "gclid", "mc_cid", "mc_eid"}


def strip_accents(value: str) -> str:
    """Viết thường và bỏ dấu: "Lập trình Đa luồng" -> "lap trinh da luong"."""
    # Unicode không tách được dấu gạch của "đ" nên phải đổi riêng
    value = value.lower().replace("đ", "d")
    decomposed = unicodedata.normalize("NFD", value)
    return "".join(c for c in decomposed if not unicodedata.combining(c))


def slugify(title: str, article_id: int) -> str:
    """Gắn id vào cuối để hai bài trùng tiêu đề vẫn có slug khác nhau."""
    base = re.sub(r"[^a-z0-9]+", "-", strip_accents(title)).strip("-")
    return f"{base[:200].rstrip('-')}-{article_id}".lstrip("-")


def normalize_url(url: str) -> str:
    """Bỏ tham số theo dõi, fragment và dấu / cuối để cùng một bài chỉ có một URL."""
    parts = urlsplit(url.strip())
    query = [
        (key, value)
        for key, value in parse_qsl(parts.query, keep_blank_values=True)
        if not key.lower().startswith("utm_") and key.lower() not in TRACKING_PARAMS
    ]
    return urlunsplit(
        (parts.scheme.lower(), parts.netloc.lower(), parts.path.rstrip("/"), urlencode(query), "")
    )


def hash_url(url: str) -> str:
    return hashlib.sha256(normalize_url(url).encode()).hexdigest()
