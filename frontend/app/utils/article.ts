export interface Article {
  slug: string
  source: string
  url: string
  image_url: string | null
  published_at: string
  title_vi: string
  summary_vi: string
  key_points: string[]
  tags: string[]
}

export interface ArticleList {
  items: Article[]
  total: number
  page: number
  page_size: number
}

// Cố định múi giờ để server và trình duyệt hiện cùng một ngày
export function formatDate(value: string) {
  return new Date(value).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })
}
