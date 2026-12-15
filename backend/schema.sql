-- Mọi thời gian đều là UTC
CREATE TABLE IF NOT EXISTS articles (
    id               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    source           VARCHAR(100)  NOT NULL,
    url              VARCHAR(2048) NOT NULL,
    url_hash         CHAR(64)      NOT NULL,
    slug             VARCHAR(255)  NULL,
    title_original   VARCHAR(500)  NOT NULL,
    content_original MEDIUMTEXT    NULL,
    image_url        VARCHAR(2048) NULL,
    published_at     DATETIME      NOT NULL,
    title_vi         VARCHAR(500)  NULL,
    summary_vi       TEXT          NULL,
    key_points       JSON          NULL,
    tags             JSON          NULL,
    search_text      TEXT          NULL,
    status           ENUM('pending', 'published', 'rejected') NOT NULL DEFAULT 'pending',
    attempts         TINYINT UNSIGNED NOT NULL DEFAULT 0,
    last_error       VARCHAR(1000) NULL,
    created_at       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_url_hash (url_hash),
    UNIQUE KEY uq_slug (slug),
    KEY idx_status_published (status, published_at)
) DEFAULT CHARSET = utf8mb4;
