import json
from collections.abc import Iterator
from datetime import UTC
from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException, Query
from pymysql.cursors import DictCursor

import config
from db import connect

app = FastAPI(title="dev-news-crawler")

COLUMNS = "slug, source, url, image_url, published_at, title_vi, summary_vi, key_points, tags"
FROM_PUBLISHED = "FROM articles WHERE status = 'published'"


def get_cursor() -> Iterator[DictCursor]:
    with connect() as conn, conn.cursor() as cur:
        yield cur


Cursor = Annotated[DictCursor, Depends(get_cursor)]


def to_json(row: dict) -> dict:
    return {
        **row,
        "published_at": row["published_at"].replace(tzinfo=UTC),
        "key_points": json.loads(row["key_points"] or "[]"),
        "tags": json.loads(row["tags"] or "[]"),
    }


def count_published(cur: DictCursor) -> int:
    cur.execute(f"SELECT COUNT(*) AS total {FROM_PUBLISHED}")
    return cur.fetchone()["total"]


def find_published(cur: DictCursor, page: int) -> list[dict]:
    cur.execute(
        f"SELECT {COLUMNS} {FROM_PUBLISHED} "
        "ORDER BY published_at DESC, id DESC LIMIT %s OFFSET %s",
        (config.PAGE_SIZE, (page - 1) * config.PAGE_SIZE),
    )
    return cur.fetchall()


def find_by_slug(cur: DictCursor, slug: str) -> dict | None:
    cur.execute(f"SELECT {COLUMNS} {FROM_PUBLISHED} AND slug = %s", (slug,))
    return cur.fetchone()


# TODO: search and tag filter
@app.get("/api/articles")
def list_articles(cur: Cursor, page: Annotated[int, Query(ge=1, le=10_000)] = 1) -> dict:
    return {
        "items": [to_json(row) for row in find_published(cur, page)],
        "total": count_published(cur),
        "page": page,
        "page_size": config.PAGE_SIZE,
    }


@app.get("/api/articles/{slug}")
def get_article(cur: Cursor, slug: str) -> dict:
    row = find_by_slug(cur, slug)
    if row is None:
        raise HTTPException(404, "Không tìm thấy bài")
    return to_json(row)
