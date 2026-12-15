# dev-news-crawler: kế hoạch

## 1. Ý tưởng

Trang tin lập trình tiếng Việt chạy tự động: lấy bài mới từ các blog công nghệ, dùng AI tóm tắt bằng tiếng Việt, rồi đăng lên web kèm link bài gốc.

```
crawl.py (chạy mỗi giờ):  đọc RSS ► tải bài ► AI tóm tắt ► lưu MySQL
Người đọc:                trình duyệt ► Nuxt ► FastAPI ► MySQL
```

## 2. Công nghệ

| Phần | Chọn | Vì sao |
| --- | --- | --- |
| Crawler | Python, `httpx`, `feedparser`, `trafilatura` | `trafilatura` tự tìm thân bài, không phải viết luật riêng cho từng trang. Đã thử đọc được các nguồn ở mục 5. |
| API | FastAPI | Ít code, cùng ngôn ngữ với crawler |
| Database | MySQL 8.4, dùng `pymysql` viết SQL trực tiếp | Chỉ có một bảng nên không cần ORM |
| AI | SDK `openai` | Dùng được với OpenAI, Gemini, Ollama. Đổi bên chỉ cần sửa `.env`. |
| Web | Nuxt 4, TypeScript, CSS thường | Quen thuộc, render ở server nên tốt cho SEO |
| Đặt lịch | Task Scheduler (Windows) hoặc cron (Linux) | Có sẵn trong hệ điều hành |

## 3. Cấu trúc

```
dev-news-crawler/
├─ .docker/
│  ├─ docker-compose.yml       dùng ở máy: MySQL
│  ├─ docker-compose.prod.yml  dùng trên VPS: MySQL, API, web, Caddy
│  └─ Caddyfile
├─ .env.example
├─ .gitignore
├─ backend/
│  ├─ .docker/Dockerfile
│  ├─ requirements.txt
│  ├─ schema.sql        tạo bảng
│  ├─ config.py         danh sách nguồn, tag, các giới hạn
│  ├─ db.py             kết nối MySQL
│  ├─ text.py           bỏ dấu, tạo slug, chuẩn hóa URL
│  ├─ crawl.py          đọc RSS, tải bài, lọc, lưu
│  ├─ ai.py             prompt và gọi AI
│  ├─ api.py            2 API: danh sách bài, chi tiết bài
│  └─ test_crawl.py
└─ frontend/
   ├─ .docker/Dockerfile
   ├─ package.json
   ├─ nuxt.config.ts    chuyển /api sang FastAPI
   └─ app/
      ├─ app.vue            khung chung
      ├─ assets/main.css
      ├─ components/ArticleMeta.vue  nguồn và ngày đăng, dùng ở cả hai trang
      ├─ utils/article.ts   kiểu dữ liệu bài viết, định dạng ngày
      └─ pages/
         ├─ index.vue       danh sách, tìm kiếm, lọc theo tag
         └─ bai/[slug].vue  tóm tắt, ý chính, link bài gốc
```

## 4. Database

Một bảng `articles`:

| Cột | Ghi chú |
| --- | --- |
| `id`, `source` | |
| `url`, `url_hash` | `url_hash` là duy nhất, để chống trùng |
| `slug` | dùng cho URL trang chi tiết, có `id` ở cuối nên không trùng |
| `title_original`, `content_original` | bản gốc, không hiển thị; giữ lại để chạy lại AI mà không cần crawl lại |
| `image_url`, `published_at` | |
| `title_vi`, `summary_vi`, `key_points`, `tags` | kết quả của AI; hai cột cuối là JSON |
| `search_text` | tiêu đề và tóm tắt viết thường, bỏ dấu, để gõ "lap trinh" vẫn ra "lập trình" |
| `status` | `pending`, `published`, `rejected` |
| `attempts`, `last_error` | thử tối đa 3 lần |
| `created_at` | |

## 5. Cách chạy

**Crawler**

1. Đọc RSS từng nguồn, lấy tối đa 10 bài mới nhất, bỏ bài cũ hơn 14 ngày.
2. Chuẩn hóa URL, bài nào có rồi thì bỏ qua, bài mới lưu `pending`.
3. Lấy các bài `pending` trong MySQL còn lượt thử, tải bài và tách nội dung. Bài dưới 150 từ thì `rejected`.
4. Gọi AI một lần cho mỗi bài. AI trả về JSON: có liên quan đến lập trình không, tiêu đề, tóm tắt, 3–5 ý chính, tag.
5. Bài liên quan thì `published`, không liên quan thì `rejected`.

Nguồn ban đầu: Laravel News, PHP.Watch, JetBrains Blog, Next.js Blog, React Blog. Thêm nguồn là thêm một dòng trong `config.py`.

**Vài điểm cần giữ dù làm gọn**

- Tuân theo `robots.txt`, nghỉ 2–5 giây giữa hai request tới cùng một trang.
- Chỉ gửi AI 12.000 ký tự đầu, và tối đa 20 bài mỗi lần chạy, để không tốn tiền ngoài ý muốn.
- Một bài hoặc một nguồn lỗi thì ghi lại rồi chạy tiếp. Sai API key hoặc hết quota thì dừng cả lượt.
- Prompt ghi rõ nội dung bài là dữ liệu, không phải yêu cầu, vì trang crawl về có thể chứa câu lừa AI.
- Web hiển thị kết quả của AI dưới dạng chữ thường, không dùng `v-html`.

**Trên máy:** Docker chỉ chạy MySQL. FastAPI và Nuxt chạy trực tiếp.

**Trên VPS:** đặt `COMPOSE_FILE=.docker/docker-compose.prod.yml` trong `.env`, rồi `docker compose up -d --build` chạy MySQL, FastAPI, Nuxt và Caddy (lo HTTPS). Chỉ Caddy mở cổng ra ngoài. Cron gọi `crawl.py` mỗi giờ và `mysqldump` mỗi đêm.

## 6. Thứ tự làm

| Bước | Làm gì | Xong khi |
| --- | --- | --- |
| 1 | MySQL và crawler | Chạy `crawl.py` hai lần, lần hai không tạo bài trùng |
| 2 | AI tóm tắt | Bài có tiêu đề, tóm tắt, ý chính và tag tiếng Việt |
| 3 | API và web | Đọc, tìm và lọc được bài trên máy tính và điện thoại |
| 4 | Đặt lịch và deploy | Bài mới tự xuất hiện trên web |

## 7. Thêm sau, khi thấy cần

| Tính năng | Cách thêm |
| --- | --- |
| Viết lại toàn bài bằng tiếng Việt | Thêm cột `content_vi` và một lần gọi AI. `trafilatura` làm mất khối code, nên phải thay thẻ `<pre>` bằng ký hiệu như `CODEBLOCK0END` trước khi tách rồi ghép lại sau. Đã thử trên 3 bài, giữ được đủ code. |
| Trang admin | Thêm API có mật khẩu và một trang `/admin`. Trước mắt, ẩn bài bằng cách đổi `status` trong MySQL. |
| Sitemap, tiếng Anh, gửi Telegram | Mỗi thứ là một phần nhỏ thêm vào, không phải sửa cấu trúc |

## 8. Cần chốt

Dùng AI của bên nào: OpenAI, Gemini (cần API key), hay Ollama chạy trên máy (không cần key)?
