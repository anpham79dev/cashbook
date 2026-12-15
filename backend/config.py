import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent.parent / ".env")

DB_HOST = os.environ["DB_HOST"]
DB_PORT = int(os.environ["DB_PORT"])
DB_NAME = os.environ["DB_NAME"]
DB_USER = os.environ["DB_USER"]
DB_PASSWORD = os.environ["DB_PASSWORD"]

AI_BASE_URL = os.getenv("AI_BASE_URL", "")
AI_API_KEY = os.getenv("AI_API_KEY", "")
AI_MODEL = os.getenv("AI_MODEL", "")

# Tên nguồn -> địa chỉ RSS. Thêm nguồn là thêm một dòng.
SOURCES = {
    "Laravel News": "https://laravel-news.com/feed",
    "PHP.Watch": "https://php.watch/feed/articles.xml",
    "JetBrains Blog": "https://blog.jetbrains.com/feed/",
    "Next.js Blog": "https://nextjs.org/feed.xml",
    "React Blog": "https://react.dev/rss.xml",
}

# AI chỉ được chọn tag trong danh sách này
TAGS = [
    "PHP", "Laravel", "JavaScript", "TypeScript", "Vue", "React", "Next.js",
    "Node.js", "Python", "Database", "DevOps", "AI", "Bảo mật", "Công cụ",
]

MAX_ITEMS_PER_SOURCE = 10
MAX_AGE_DAYS = 14
MIN_WORDS = 150
MAX_AI_CHARS = 12_000
MAX_AI_ARTICLES_PER_RUN = 20
MAX_ATTEMPTS = 3
REQUEST_DELAY_SECONDS = (2, 5)

PAGE_SIZE = 20
