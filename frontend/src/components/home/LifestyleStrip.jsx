import { Link } from 'react-router-dom'

const STORIES = [
  {
    tag: 'Lifestyle',
    title: 'Mặc gì khi đi cà phê cuối tuần?',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80',
  },
  {
    tag: 'Sport',
    title: 'Bộ đồ chạy bộ chuẩn cho mùa hè',
    image: 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?w=800&q=80',
  },
  {
    tag: 'Style Tip',
    title: '5 cách phối quần jean cơ bản',
    image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=800&q=80',
  },
]

export default function LifestyleStrip() {
  return (
    <section className="px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex items-end justify-between mb-6 sm:mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-black uppercase tracking-tight">
            Phong cách HIHI
          </h2>
          <p className="text-sm sm:text-base text-gray-500 mt-2">
            Cảm hứng phối đồ cho mọi dịp
          </p>
        </div>
        <Link to="/new" className="hidden sm:inline-block text-xs font-bold uppercase tracking-widest text-gray-500 hover:text-black border-b border-gray-300 hover:border-black transition-colors pb-0.5">
          Xem tất cả →
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        {STORIES.map((s) => (
          <article key={s.title} className="group cursor-pointer">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-gray-100 mb-4">
              <img
                src={s.image}
                alt={s.title}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <span className="absolute top-4 left-4 inline-block px-3 py-1 bg-white/90 backdrop-blur-sm text-[10px] sm:text-xs font-bold uppercase tracking-widest rounded-full text-black">
                {s.tag}
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-black leading-snug group-hover:text-gray-700 transition-colors">
              {s.title}
            </h3>
            <span className="inline-flex items-center gap-1 mt-2 text-xs font-semibold text-gray-500 group-hover:text-black transition-colors">
              Đọc tiếp
              <svg className="w-3 h-3 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </span>
          </article>
        ))}
      </div>
    </section>
  )
}
