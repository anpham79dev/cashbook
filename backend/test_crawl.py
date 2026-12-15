from text import hash_url, normalize_url, slugify, strip_accents


def test_strip_accents():
    assert strip_accents("Lập trình Đa luồng") == "lap trinh da luong"


def test_slugify():
    assert slugify("Next.js 16.5: có gì mới?", 12) == "next-js-16-5-co-gi-moi-12"
    assert slugify("???", 7) == "7"
    assert len(slugify("a" * 500, 1)) <= 255


def test_normalize_url_removes_tracking():
    url = "https://Laravel-News.com/post/?utm_source=feed&utm_medium=x&id=5#top"
    assert normalize_url(url) == "https://laravel-news.com/post?id=5"


def test_same_article_has_same_hash():
    assert hash_url("https://a.com/post/") == hash_url("https://a.com/post?utm_source=rss")
    assert hash_url("https://a.com/post?id=1") != hash_url("https://a.com/post?id=2")
