import { useRef, useState, useEffect, useCallback } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import ProductCard from '../ui/ProductCard'

export default function ProductSlider({ title, products = [], isLoading = false, error = null }) {
  const scrollRef = useRef(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    setCanScrollLeft(el.scrollLeft > 4)
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4)
  }, [])

  useEffect(() => {
    updateScrollState()
    const el = scrollRef.current
    if (!el) return
    el.addEventListener('scroll', updateScrollState, { passive: true })
    window.addEventListener('resize', updateScrollState)
    return () => {
      el.removeEventListener('scroll', updateScrollState)
      window.removeEventListener('resize', updateScrollState)
    }
  }, [updateScrollState, products.length])

  const scrollByCard = (direction) => {
    const el = scrollRef.current
    if (!el) return
    const card = el.querySelector('[data-slider-item]')
    const distance = card ? card.clientWidth + 16 /* gap */ : el.clientWidth * 0.8
    el.scrollBy({ left: direction * distance, behavior: 'smooth' })
  }

  return (
    <section className="relative">
      {/* Header */}
      <div className="flex items-center justify-between mb-5 sm:mb-7">
        <h2 className="text-xl sm:text-2xl font-black text-black uppercase tracking-tight">
          {title}
        </h2>

        {/* Nav buttons (desktop — góc trên phải) */}
        <div className="hidden sm:flex gap-2">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            disabled={!canScrollLeft}
            aria-label="Cuộn trái"
            className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-200 bg-white hover:border-black hover:bg-black hover:text-white disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-current disabled:hover:border-gray-200 transition-all"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            disabled={!canScrollRight}
            aria-label="Cuộn phải"
            className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-200 bg-white hover:border-black hover:bg-black hover:text-white disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-current disabled:hover:border-gray-200 transition-all"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Slider container */}
      <div className="relative">
        {/* Loading skeleton */}
        {isLoading && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[3/4] bg-gray-200 rounded-lg mb-3" />
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        )}

        {!isLoading && error && (
          <div className="text-center py-12">
            <p className="text-red-500 font-semibold text-sm">Lỗi tải dữ liệu: {error}</p>
          </div>
        )}

        {!isLoading && !error && products.length === 0 && (
          <p className="text-center text-gray-400 text-sm py-12">Chưa có sản phẩm nào</p>
        )}

        {!isLoading && !error && products.length > 0 && (
          <div
            ref={scrollRef}
            className="flex gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth scrollbar-hide -mx-3 px-3 sm:mx-0 sm:px-0"
          >
            {products.map((product) => (
              <div
                key={product.id}
                data-slider-item
                className="snap-start shrink-0 basis-1/2 md:basis-1/3 lg:basis-1/4"
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}

        {/* Mobile floating arrows (chỉ hiện khi cần) */}
        {!isLoading && !error && products.length > 0 && (
          <>
            {canScrollLeft && (
              <button
                type="button"
                onClick={() => scrollByCard(-1)}
                aria-label="Cuộn trái"
                className="sm:hidden absolute left-1 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-full bg-white shadow-md border border-gray-200"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            {canScrollRight && (
              <button
                type="button"
                onClick={() => scrollByCard(1)}
                aria-label="Cuộn phải"
                className="sm:hidden absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-full bg-white shadow-md border border-gray-200"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </>
        )}
      </div>
    </section>
  )
}
