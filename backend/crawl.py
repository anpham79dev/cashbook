"""Chạy mỗi giờ: đọc RSS, tải bài, gọi AI, lưu MySQL."""

import logging
import sys

import config
from db import connect

log = logging.getLogger("crawl")


def collect_new_articles(conn) -> None:
    """Đọc RSS từng nguồn, lưu bài chưa có với trạng thái pending."""
    log.info("Đọc RSS: chưa làm (bước 1), có %d nguồn", len(config.SOURCES))


def download_pending(conn) -> None:
    """Tải nội dung cho bài pending chưa có content_original; bài quá ngắn thì rejected."""
    log.info("Tải bài: chưa làm (bước 1)")


def summarize_pending(conn) -> None:
    """Gọi AI cho bài pending đã có nội dung, rồi chuyển sang published hoặc rejected."""
    log.info("Gọi AI: chưa làm (bước 2)")


def main() -> None:
    # Windows ghi log ra file bằng bảng mã cũ, không có tiếng Việt
    sys.stderr.reconfigure(encoding="utf-8")
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
    with connect() as conn:
        collect_new_articles(conn)
        download_pending(conn)
        summarize_pending(conn)


if __name__ == "__main__":
    main()
