import { Link } from 'react-router-dom'

const CATEGORIES = [
  {
    label: 'NAM',
    description: 'Áo thun, polo, sơ mi & quần jogger',
    href: '/category/nam',
    image: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=800&q=80',
  },
  {
    label: 'NỮ',
    description: 'Sport bra, croptop & legging',
    href: '/category/nu',
    image: 'https://images.unsplash.com/photo-1581044777550-4cfa60707c03?w=800&q=80',
  },
  {
    label: 'THỂ THAO',
    description: 'Chạy bộ, gym, yoga & pickleball',
    href: '/category/the-thao',
    image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80',
  },
  {
    label: 'PHỤ KIỆN',
    description: 'Tất, mũ, túi & thắt lưng',
    href: '/category/phu-kien',
    image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&q=80',
  },
]

export default function CategoryGrid() {
  return (
    <section className="px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="text-center mb-8 sm:mb-10">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-black uppercase tracking-tight">
          Khám phá danh mục
        </h2>
        <p className="text-sm sm:text-base text-gray-500 mt-2">
          Chọn phong cách phù hợp với bạn
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        {CATEGORIES.map((cat) => (
          <Link
            key={cat.label}
            to={cat.href}
            className="group relative aspect-[3/4] overflow-hidden rounded-2xl bg-gray-100 block"
          >
            {/* Ảnh nền */}
            <img
              src={cat.image}
              alt={cat.label}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            />

            {/* Gradient overlay — đậm dần khi hover */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent transition-opacity duration-500 group-hover:from-black/90" />

            {/* Nội dung text */}
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 text-white">
              <h3 className="text-lg sm:text-2xl font-black tracking-wide">{cat.label}</h3>
              <p className="text-xs sm:text-sm text-white/80 mt-1 line-clamp-2 hidden sm:block">{cat.description}</p>
              <span className="inline-flex items-center gap-1 mt-3 text-[11px] sm:text-xs font-bold uppercase tracking-widest opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                Xem ngay
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
