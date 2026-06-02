const COMMITMENTS = [
  { icon: '🔄', title: 'Đổi trả 60 ngày', desc: 'Đổi trả miễn phí trong vòng 60 ngày kể cả đã giặt' },
  { icon: '🚚', title: 'Freeship 200K', desc: 'Miễn phí vận chuyển toàn quốc cho đơn từ 200.000đ' },
  { icon: '✅', title: 'Hàng chính hãng', desc: '100% sản phẩm sản xuất tại Việt Nam, chất lượng đảm bảo' },
  { icon: '💚', title: 'Hỗ trợ 24/7', desc: 'Đội ngũ chăm sóc khách hàng luôn sẵn sàng' },
]

export default function BrandStory() {
  return (
    <section className="px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Brand story — 2 cột */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-center mb-14 sm:mb-20">
        <div className="relative aspect-[4/5] sm:aspect-square lg:aspect-[4/5] overflow-hidden rounded-2xl group">
          <img
            src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=1200&q=80"
            alt="HIHI Brand Story"
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
        </div>

        <div className="lg:py-8">
          <span className="inline-block mb-4 text-xs font-bold uppercase tracking-[0.2em] text-gray-500">
            Made in Vietnam
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-black leading-tight tracking-tight mb-5">
            Câu chuyện của <span className="italic text-red-500">HIHI</span>
          </h2>
          <p className="text-base sm:text-lg text-gray-600 leading-relaxed mb-4">
            HIHI ra đời với khát vọng mang đến cho người Việt những sản phẩm thời trang
            <strong className="text-black"> chất lượng cao</strong> với mức giá hợp lý.
          </p>
          <p className="text-sm sm:text-base text-gray-500 leading-relaxed mb-7">
            Mỗi sản phẩm đều được nghiên cứu kỹ lưỡng từ chất liệu, đường may đến phom dáng —
            nhằm đem lại trải nghiệm thoải mái nhất cho bạn từ sáng đến tối.
          </p>
          <div className="flex flex-wrap gap-6 text-sm">
            <div>
              <p className="text-3xl font-black text-black">1M+</p>
              <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">Khách hàng</p>
            </div>
            <div>
              <p className="text-3xl font-black text-black">500+</p>
              <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">Sản phẩm</p>
            </div>
            <div>
              <p className="text-3xl font-black text-black">34</p>
              <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">Tỉnh thành</p>
            </div>
          </div>
        </div>
      </div>

      {/* Cam kết — 4 ô icon */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        {COMMITMENTS.map((c) => (
          <div
            key={c.title}
            className="text-center p-5 sm:p-7 bg-gray-50 rounded-2xl hover:bg-gray-100 hover:shadow-md transition-all duration-300 hover:-translate-y-1"
          >
            <span className="text-3xl sm:text-4xl block mb-3">{c.icon}</span>
            <h3 className="text-sm sm:text-base font-bold text-black mb-1">{c.title}</h3>
            <p className="text-xs sm:text-sm text-gray-500 leading-snug">{c.desc}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
