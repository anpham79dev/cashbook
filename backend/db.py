import pymysql
from pymysql.cursors import DictCursor

import config


def connect() -> pymysql.Connection:
    """Dùng với `with`: kết nối tự đóng khi ra khỏi khối."""
    return pymysql.connect(
        host=config.DB_HOST,
        port=config.DB_PORT,
        user=config.DB_USER,
        password=config.DB_PASSWORD,
        database=config.DB_NAME,
        charset="utf8mb4",
        cursorclass=DictCursor,
        autocommit=True,
    )
