"""Hourly job: read RSS, download articles, summarize, save."""

import logging
import sys

from pymysql import Connection

import config
from db import connect

log = logging.getLogger("crawl")


def collect_new_articles(conn: Connection) -> None:
    """Save new RSS items as pending."""
    log.info("Đọc RSS: chưa làm (bước 1), có %d nguồn", len(config.SOURCES))


def download_pending(conn: Connection) -> None:
    """Fetch content for pending articles; reject short ones."""
    log.info("Tải bài: chưa làm (bước 1)")


def summarize_pending(conn: Connection) -> None:
    """Summarize downloaded articles, then publish or reject."""
    log.info("Gọi AI: chưa làm (bước 2)")


def main() -> None:
    # Redirected output on Windows is not UTF-8 by default
    sys.stderr.reconfigure(encoding="utf-8")
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
    with connect() as conn:
        collect_new_articles(conn)
        download_pending(conn)
        summarize_pending(conn)


if __name__ == "__main__":
    main()
