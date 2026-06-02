import { Link } from 'react-router-dom'

const COLLECTIONS = [
  {
    eyebrow: 'BST Cao Cấp',
    title: 'TINH HOA Á ĐÔNG',
    description: 'Chất liệu lụa cao cấp, phom dáng tinh tế cho doanh nhân hiện đại',
    cta: 'Khám phá',
    href: '/category/nam',
    image: 'https://images.unsplash.com/photo-1611312449408-fcece27cdbb7?w=1200&q=80',
    accent: 'bg-amber-50',
  },
  {
    eyebrow: 'Limited Edition',
    title: 'STREET CULTURE',
    description: 'Phong cách đường phố trẻ trung, năng động và đầy bản lĩnh',
    cta: 'Mua ngay',
    href: '/category/nam',
    image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=1200&q=80',
    accent: 'bg-zinc-100',
  },
]

export default function CollectionShowcase() {
  return (
    <section className="px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-5">
        {COLLECTIONS.map((c) => (
          <Link
            key={c.title}
            to={c.href}
            className="group relative aspect-[4/5] sm:aspect-[16/10] md:aspect-[4/5] overflow-hidden rounded-2xl block bg-gray-100"
          >
            <img
              src={c.image}
              alt={c.title}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105"
            />
            {/* Vignette */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

            <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-10 text-white">
              <span className="inline-block self-start mb-3 px-3 py-1 bg-white/15 backdrop-blur-sm border border-white/30 text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] rounded-full">
                {c.eyebrow}
              </span>
              <h3 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mb-2 sm:mb-3">
                {c.title}
              </h3>
              <p className="text-sm sm:text-base text-white/85 max-w-md mb-5 leading-relaxed">
                {c.description}
              </p>
              <span className="inline-flex items-center gap-2 self-start bg-white text-black text-xs sm:text-sm font-bold uppercase tracking-widest px-6 py-3 rounded-full transition-all duration-300 group-hover:bg-black group-hover:text-white group-hover:gap-3">
                {c.cta}
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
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
