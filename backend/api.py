import json
from datetime import UTC
from typing import Annotated

from fastapi import FastAPI, HTTPException, Query

import config
from db import connect

app = FastAPI(title="dev-news-crawler")

COLUMNS = "slug, source, url, image_url, published_at, title_vi, summary_vi, key_points, tags"


def to_json(row: dict) -> dict:
    return {
        **row,
        "published_at": row["published_at"].replace(tzinfo=UTC),
        "key_points": json.loads(row["key_points"] or "[]"),
        "tags": json.loads(row["tags"] or "[]"),
    }


# Tìm kiếm và lọc theo tag: bước 3
@app.get("/api/articles")
def list_articles(page: Annotated[int, Query(ge=1, le=10_000)] = 1) -> dict:
    with connect() as conn, conn.cursor() as cur:
        cur.execute("SELECT COUNT(*) AS total FROM articles WHERE status = 'published'")
        total = cur.fetchone()["total"]
        cur.execute(
            f"SELECT {COLUMNS} FROM articles WHERE status = 'published' "
            "ORDER BY published_at DESC, id DESC LIMIT %s OFFSET %s",
            (config.PAGE_SIZE, (page - 1) * config.PAGE_SIZE),
        )
        items = [to_json(row) for row in cur.fetchall()]
    return {"items": items, "total": total, "page": page, "page_size": config.PAGE_SIZE}


@app.get("/api/articles/{slug}")
def get_article(slug: str) -> dict:
    with connect() as conn, conn.cursor() as cur:
        cur.execute(
            f"SELECT {COLUMNS} FROM articles WHERE slug = %s AND status = 'published'", (slug,)
        )
        row = cur.fetchone()
    if row is None:
        raise HTTPException(404, "Không tìm thấy bài")
    return to_json(row)
