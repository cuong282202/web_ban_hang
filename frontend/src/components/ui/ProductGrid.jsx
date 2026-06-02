import { useState, useEffect } from 'react'
import ProductCard from './ProductCard'
import { API_URL } from '../../utils/api'

export default function ProductGrid({ title = 'SẢN PHẨM BÁN CHẠY' }) {
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetch(`${API_URL}/products`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((data) => {
        console.log('Dữ liệu nhận được:', data)
        setProducts(data)
        setIsLoading(false)
      })
      .catch((err) => {
        console.error('Lỗi tải sản phẩm:', err)
        setError(err.message)
        setIsLoading(false)
      })
  }, [])

  return (
    <section>
      {/* Section header */}
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-xl sm:text-2xl font-black text-black uppercase tracking-tight">
          {title}
        </h2>
        <a
          href="#"
          className="text-xs font-semibold uppercase tracking-widest text-gray-500 hover:text-black transition-colors border-b border-gray-300 hover:border-black pb-0.5"
        >
          Xem tất cả →
        </a>
      </div>

      {/* Loading skeleton */}
      {isLoading && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[3/4] bg-gray-200 rounded-md mb-3" />
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
              <div className="h-4 bg-gray-200 rounded w-1/2" />
            </div>
          ))}
        </div>
      )}

      {/* Error state */}
      {!isLoading && error && (
        <div className="text-center py-16">
          <p className="text-red-500 font-semibold">Lỗi kết nối máy chủ: {error}</p>
          <p className="text-gray-400 text-sm mt-2">Hãy kiểm tra backend đang chạy tại {API_URL}</p>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !error && products.length === 0 && (
        <div className="text-center py-16">
          <p className="text-gray-500 font-medium">Kho hàng đang trống</p>
        </div>
      )}

      {/* Grid */}
      {!isLoading && !error && products.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  )
}
