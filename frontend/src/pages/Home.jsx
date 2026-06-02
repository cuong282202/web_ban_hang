import { useEffect, useState } from 'react'
import HeroBanner from '../components/ui/HeroBanner'
import ProductSlider from '../components/home/ProductSlider'
import CategoryGrid from '../components/home/CategoryGrid'
import CollectionShowcase from '../components/home/CollectionShowcase'
import LifestyleStrip from '../components/home/LifestyleStrip'
import BrandStory from '../components/home/BrandStory'
import { API_URL } from '../utils/api'

const API = `${API_URL}/products`

export default function Home() {
  const [newest, setNewest] = useState([])
  const [bestSelling, setBestSelling] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false

    const fetchJson = async (url) => {
      const res = await fetch(url)
      if (!res.ok) throw new Error(`HTTP ${res.status} cho ${url}`)
      return res.json()
    }

    Promise.all([
      fetchJson(`${API}/newest`),
      fetchJson(`${API}/bestselling`),
    ])
      .then(([newestData, bestData]) => {
        if (cancelled) return
        setNewest(newestData)
        setBestSelling(bestData)
      })
      .catch((err) => {
        if (cancelled) return
        console.error('Lỗi tải sản phẩm trang chủ:', err)
        setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => { cancelled = true }
  }, [])

  return (
    <main className="flex-grow">
      <HeroBanner />

      <div className="py-12 sm:py-16 lg:py-20 space-y-14 sm:space-y-20">
        {/* Grid danh mục — Coolmate-style */}
        <CategoryGrid />

        {/* Sản phẩm mới */}
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <ProductSlider
            title="SẢN PHẨM MỚI"
            products={newest}
            isLoading={isLoading}
            error={error}
          />
        </div>

        {/* 2 BST nổi bật */}
        <CollectionShowcase />

        {/* Sản phẩm bán chạy */}
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <ProductSlider
            title="SẢN PHẨM BÁN CHẠY"
            products={bestSelling}
            isLoading={isLoading}
            error={error}
          />
        </div>

        {/* Lifestyle stories */}
        <LifestyleStrip />

        {/* Brand story + cam kết */}
        <BrandStory />
      </div>
    </main>
  )
}
