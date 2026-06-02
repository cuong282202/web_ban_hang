import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'

const SLIDES = [
  {
    id: 0,
    badge: 'New Arrival 2026',
    heading: ['BỘ SƯU TẬP', 'MỚI 2026'],
    description: 'Phong cách hiện đại, chất liệu cao cấp — thiết kế cho cuộc sống năng động của người Việt.',
    image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1920&q=80',
    ctaLabel: 'Mua Ngay',
    ctaHref: '/new',
    ctaSecondary: 'Xem Bộ Sưu Tập',
    ctaSecondaryHref: '/category/nam',
    accentColor: 'from-black/70 via-black/40',
  },
  {
    id: 1,
    badge: 'SALE — Giảm đến 50%',
    heading: ['THANH LÝ', 'CUỐI MÙA'],
    description: 'Hàng trăm sản phẩm được giảm giá sâu. Số lượng có hạn — đừng bỏ lỡ!',
    image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1920&q=80',
    ctaLabel: 'Săn Sale Ngay',
    ctaHref: '/sale',
    ctaSecondary: 'Xem Tất Cả',
    ctaSecondaryHref: '/sale',
    accentColor: 'from-red-900/70 via-red-900/30',
  },
  {
    id: 2,
    badge: 'BST Thể Thao',
    heading: ['ACTIVE &', 'SPORTWEAR'],
    description: 'Đồ thể thao công nghệ CoolDry — thấm hút mồ hôi vượt trội, co giãn 4 chiều.',
    image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1920&q=80',
    ctaLabel: 'Khám Phá',
    ctaHref: '/category/the-thao',
    ctaSecondary: 'Đồ Thể Thao',
    ctaSecondaryHref: '/category/the-thao',
    accentColor: 'from-blue-900/70 via-slate-900/40',
  },
]

const AUTO_PLAY_INTERVAL = 6000

export default function HeroBanner() {
  const [current, setCurrent] = useState(0)
  const [animating, setAnimating] = useState(false)

  const goTo = useCallback((index) => {
    if (animating) return
    setAnimating(true)
    setCurrent((index + SLIDES.length) % SLIDES.length)
    setTimeout(() => setAnimating(false), 600)
  }, [animating])

  const prev = () => goTo(current - 1)
  const next = useCallback(() => goTo(current + 1), [current, goTo])

  useEffect(() => {
    const timer = setInterval(next, AUTO_PLAY_INTERVAL)
    return () => clearInterval(timer)
  }, [next])

  const slide = SLIDES[current]

  return (
    <section className="relative h-[80vh] min-h-[520px] max-h-[760px] overflow-hidden bg-black">
      {/* Background image với Ken Burns slow zoom */}
      <div key={`img-${current}`} className="absolute inset-0">
        <img
          src={slide.image}
          alt={slide.heading.join(' ')}
          className="w-full h-full object-cover animate-ken-burns"
          loading="eager"
        />
        {/* Dark gradient overlay để text nổi bật */}
        <div className={`absolute inset-0 bg-gradient-to-r ${slide.accentColor} to-transparent`} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
      </div>

      {/* Arrow: Left */}
      <button
        onClick={prev}
        aria-label="Slide trước"
        className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-white/90 hover:bg-white shadow-lg flex items-center justify-center transition-all hover:scale-110 active:scale-95"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      {/* Arrow: Right */}
      <button
        onClick={next}
        aria-label="Slide tiếp theo"
        className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-white/90 hover:bg-white shadow-lg flex items-center justify-center transition-all hover:scale-110 active:scale-95"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Slide content — left-aligned style Coolmate */}
      <div
        key={`txt-${current}`}
        className={`relative z-10 h-full flex items-center px-6 sm:px-12 lg:px-20 transition-opacity duration-500 ${animating ? 'opacity-0' : 'opacity-100'}`}
      >
        <div className="max-w-2xl text-white">
          <span className="inline-block mb-5 px-4 py-1.5 bg-white/15 backdrop-blur-sm border border-white/30 text-white text-xs font-bold uppercase tracking-[0.2em] rounded-full animate-fade-up animate-float-y">
            {slide.badge}
          </span>

          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black leading-[1.02] tracking-tight mb-5 animate-fade-up" style={{ animationDelay: '0.1s' }}>
            {slide.heading[0]}
            <br />
            <span className="text-white/85">{slide.heading[1]}</span>
          </h1>

          <p className="text-base sm:text-lg text-white/85 max-w-xl mb-8 leading-relaxed animate-fade-up" style={{ animationDelay: '0.2s' }}>
            {slide.description}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 animate-fade-up" style={{ animationDelay: '0.3s' }}>
            <Link
              to={slide.ctaHref}
              className="inline-block bg-white text-black text-sm font-bold uppercase tracking-widest px-10 py-4 rounded-full hover:bg-gray-100 active:scale-95 transition-all duration-200 shadow-lg"
            >
              {slide.ctaLabel}
            </Link>
            <Link
              to={slide.ctaSecondaryHref}
              className="inline-block bg-transparent text-white text-sm font-bold uppercase tracking-widest px-10 py-4 rounded-full border-2 border-white hover:bg-white hover:text-black active:scale-95 transition-all duration-200"
            >
              {slide.ctaSecondary}
            </Link>
          </div>
        </div>
      </div>

      {/* Pagination dots */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2.5 items-center">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            aria-label={`Chuyển đến slide ${i + 1}`}
            className={`rounded-full transition-all duration-300 ${
              i === current
                ? 'w-8 h-2.5 bg-white'
                : 'w-2.5 h-2.5 bg-white/40 hover:bg-white/70'
            }`}
          />
        ))}
      </div>
    </section>
  )
}
