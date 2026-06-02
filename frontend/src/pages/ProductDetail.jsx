import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Star, Wind, Shield, Droplets, Leaf, ChevronDown, ChevronUp, Ticket, Check } from 'lucide-react'
import useCartStore from '../store/useCartStore'
import useAuthStore from '../store/useAuthStore'
import SizeGuideModal from '../components/ui/SizeGuideModal'
import { hexToVietnameseName } from '../utils/colorName'
import { API_URL as API } from '../utils/api'

const safeParseArray = (s) => {
  if (Array.isArray(s)) return s
  try { return JSON.parse(s || '[]') } catch { return [] }
}

const formatVND = (price) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)

const formatDate = (d) =>
  new Date(d).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })

// Star rating component
function StarRating({ rating, size = 'w-4 h-4', interactive = false, onChange }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type={interactive ? 'button' : undefined}
          onClick={() => interactive && onChange?.(i)}
          className={interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'}
        >
          <Star
            className={`${size} ${i <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
          />
        </button>
      ))}
    </div>
  )
}

export default function ProductDetail() {
  const { id } = useParams()
  const { addToCart, openCart } = useCartStore()
  const { isLoggedIn, token, openAuthModal } = useAuthStore()

  const [product, setProduct] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const [selectedColor, setSelectedColor] = useState(null)
  const [selectedSize, setSelectedSize] = useState(null)
  const [sizeError, setSizeError] = useState(false)
  const [activeImageIdx, setActiveImageIdx] = useState(0)

  // Reviews
  const [reviews, setReviews] = useState([])
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [reviewSubmitting, setReviewSubmitting] = useState(false)
  const [reviewError, setReviewError] = useState('')

  // Related products
  const [related, setRelated] = useState([])

  // Description toggle
  const [showFullDesc, setShowFullDesc] = useState(false)

  // Size guide modal
  const [isSizeModalOpen, setIsSizeModalOpen] = useState(false)

  // Vouchers (công khai) + ID đã thu thập
  const [vouchers, setVouchers] = useState([])
  const [claimedIds, setClaimedIds] = useState(new Set())
  const [claimingId, setClaimingId] = useState(null)

  // Fetch product
  useEffect(() => {
    setIsLoading(true)
    fetch(`${API}/products/${id}`)
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() })
      .then((data) => { setProduct(data); setIsLoading(false) })
      .catch((err) => { setError(err.message); setIsLoading(false) })
  }, [id])

  // Fetch reviews
  useEffect(() => {
    fetch(`${API}/reviews/${id}`)
      .then((r) => r.json())
      .then(setReviews)
      .catch(() => {})
  }, [id])

  // Fetch related products
  useEffect(() => {
    fetch(`${API}/products`)
      .then((r) => r.json())
      .then((all) => {
        const others = all.filter((p) => p.id !== Number(id))
        const shuffled = others.sort(() => 0.5 - Math.random())
        setRelated(shuffled.slice(0, 4))
      })
      .catch(() => {})
  }, [id])

  // Fetch voucher công khai + ví của user (nếu đã đăng nhập)
  useEffect(() => {
    fetch(`${API}/vouchers/public`)
      .then((r) => r.json())
      .then((data) => setVouchers(Array.isArray(data) ? data : []))
      .catch(() => {})

    if (token) {
      fetch(`${API}/vouchers/my`, { headers: { Authorization: `Bearer ${token}` } })
        .then((r) => r.json())
        .then((data) => {
          if (Array.isArray(data)) setClaimedIds(new Set(data.map((uv) => uv.id)))
        })
        .catch(() => {})
    }
  }, [token])

  const handleClaimVoucher = async (voucherId) => {
    if (!isLoggedIn) { openAuthModal(); return }
    setClaimingId(voucherId)
    try {
      const res = await fetch(`${API}/vouchers/${voucherId}/claim`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok) {
        setClaimedIds((prev) => new Set([...prev, voucherId]))
      } else {
        window.alert(data.message || `Lỗi ${res.status}`)
      }
    } catch (err) {
      window.alert('Không thể kết nối tới máy chủ')
    }
    setClaimingId(null)
  }

  // Review stats
  const avgRating = reviews.length > 0
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : 0
  const ratingCounts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }))

  // Parse mảng dynamic từ DB — fallback an toàn cho sản phẩm cũ chỉ có image_url
  const productImages = (() => {
    const parsed = safeParseArray(product?.images)
    if (parsed.length > 0) return parsed
    return product?.image_url ? [product.image_url] : []
  })()
  const productSizes  = safeParseArray(product?.sizes)
  const productColors = safeParseArray(product?.colors)

  // Giá hiển thị (đã trừ % giảm giá nếu có)
  const discountPercent = parseInt(product?.discount_percent) || 0
  const hasDiscount = discountPercent > 0
  const salePrice = product ? Math.round(product.price * (100 - discountPercent) / 100) : 0

  const handleAddToCart = () => {
    if (productSizes.length > 0 && !selectedSize) { setSizeError(true); return }
    setSizeError(false)
    addToCart({
      id: product.id,
      name: product.name,
      price: hasDiscount ? salePrice : product.price,
      image: productImages[0] || product.image_url,
      color: selectedColor || null,
      size: selectedSize || null,
    })
    openCart()
  }

  const handleSubmitReview = async (e) => {
    e.preventDefault()
    setReviewSubmitting(true)
    setReviewError('')
    try {
      const res = await fetch(`${API}/reviews/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ rating: reviewRating, comment: reviewComment }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok) {
        setReviews((prev) => [data, ...prev])
        setReviewComment('')
        setReviewRating(5)
      } else {
        setReviewError(data.message || `Gửi thất bại (HTTP ${res.status})`)
      }
    } catch (err) {
      console.error('Lỗi gửi đánh giá:', err)
      setReviewError('Không thể kết nối tới máy chủ.')
    }
    setReviewSubmitting(false)
  }

  if (isLoading) return (
    <main className="flex-grow">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="aspect-[3/4] bg-gray-200 rounded-2xl animate-pulse" />
          <div className="space-y-4">
            <div className="h-6 bg-gray-200 rounded w-1/3 animate-pulse" />
            <div className="h-10 bg-gray-200 rounded w-3/4 animate-pulse" />
            <div className="h-8 bg-gray-200 rounded w-1/4 animate-pulse" />
          </div>
        </div>
      </div>
    </main>
  )

  if (error) return (
    <main className="flex-grow flex items-center justify-center py-20">
      <p className="text-red-500 font-semibold">Lỗi: {error}</p>
    </main>
  )

  if (!product) return (
    <main className="flex-grow flex items-center justify-center py-20">
      <p className="text-gray-500">Không tìm thấy sản phẩm</p>
    </main>
  )

  return (
    <main className="flex-grow bg-white">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8">

        {/* Breadcrumb */}
        <nav className="text-[11px] sm:text-sm text-gray-400 mb-3 sm:mb-8 flex gap-1.5 sm:gap-2 items-center flex-wrap">
          <Link to="/" className="hover:text-black transition-colors">Trang chủ</Link>
          <span>/</span>
          <span className="text-gray-700 font-medium line-clamp-1">{product.name}</span>
        </nav>

        {/* ═══════════ SECTION 1: Gallery + Info ═══════════ */}
        <div className="flex flex-col lg:flex-row lg:gap-14 gap-5">

          {/* LEFT: Gallery */}
          <div className="space-y-2 sm:space-y-3 lg:w-1/2 w-full">
            <div className="aspect-[3/4] bg-gray-100 rounded-xl sm:rounded-2xl overflow-hidden">
              {productImages.length > 0 ? (
                <img
                  src={productImages[activeImageIdx] || productImages[0]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-300">
                  <svg className="w-20 h-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              )}
            </div>
            {productImages.length > 1 && (
              <div className="grid grid-cols-5 gap-2 sm:gap-3">
                {productImages.slice(0, 5).map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveImageIdx(i)}
                    className={`aspect-square bg-gray-100 rounded-lg sm:rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                      activeImageIdx === i ? 'border-black' : 'border-transparent hover:border-gray-300'
                    }`}
                  >
                    <img src={img} alt={`${product.name} ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: Product Info */}
          <div className="flex flex-col lg:w-1/2 w-full">
            {/* Title + rating summary */}
            <div className="mb-3 sm:mb-4">
              <h1 className="text-lg sm:text-2xl lg:text-3xl font-black text-black leading-tight mb-1.5 sm:mb-2">
                {product.name}
              </h1>
              {reviews.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  <StarRating rating={Math.round(avgRating)} />
                  <span className="text-xs sm:text-sm font-semibold text-gray-700">{avgRating}</span>
                  <span className="text-xs sm:text-sm text-gray-400">({reviews.length} đánh giá)</span>
                </div>
              )}
            </div>

            {/* Price */}
            <div className="flex items-center gap-3 mb-4 sm:mb-6 flex-wrap">
              {hasDiscount ? (
                <>
                  <span className="text-xl sm:text-3xl font-black text-red-500">{formatVND(salePrice)}</span>
                  <span className="text-sm sm:text-lg text-gray-400 line-through">{formatVND(product.price)}</span>
                  <span className="text-xs sm:text-sm font-bold bg-red-500 text-white px-2 py-1 rounded">-{discountPercent}%</span>
                </>
              ) : (
                <span className="text-xl sm:text-3xl font-black text-black">{formatVND(product.price)}</span>
              )}
            </div>

            {/* Short description */}
            {product.description && (
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-4 sm:mb-6 line-clamp-3 sm:line-clamp-none">{product.description}</p>
            )}

            <hr className="border-gray-100 mb-4 sm:mb-6" />

            {/* Color — chỉ render nếu sản phẩm có màu */}
            {productColors.length > 0 && (
              <div className="mb-4 sm:mb-6">
                <p className="text-xs sm:text-sm font-bold text-gray-700 mb-2 sm:mb-3 flex items-center gap-2">
                  <span>Màu sắc:</span>
                  {selectedColor ? (
                    <>
                      <span
                        className="inline-block w-4 h-4 rounded-sm border border-gray-300 align-middle"
                        style={{ backgroundColor: selectedColor }}
                      />
                      <span className="font-normal text-gray-600">{hexToVietnameseName(selectedColor)}</span>
                    </>
                  ) : (
                    <span className="font-normal text-gray-400">Chưa chọn</span>
                  )}
                </p>
                <div className="flex gap-2 sm:gap-3 flex-wrap">
                  {productColors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 transition-all ${
                        selectedColor === color ? 'border-black scale-110 shadow-md' : 'border-gray-200 hover:border-gray-400'
                      }`}
                      style={{ backgroundColor: color }}
                      aria-label={color}
                      title={color}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Size — chỉ render nếu sản phẩm có size */}
            {productSizes.length > 0 && (
              <div className="mb-4 sm:mb-6">
                <div className="flex items-center justify-between mb-2 sm:mb-3">
                  <p className="text-xs sm:text-sm font-bold text-gray-700">
                    Kích cỡ: {selectedSize && <span className="font-normal text-gray-500">{selectedSize}</span>}
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsSizeModalOpen(true)}
                    className="text-[11px] sm:text-xs text-blue-600 underline hover:text-blue-800 transition-colors"
                  >
                    Hướng dẫn chọn size
                  </button>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {productSizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => { setSelectedSize(size); setSizeError(false) }}
                      className={`min-w-[44px] sm:min-w-[48px] h-10 sm:h-12 px-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-bold border-2 transition-all ${
                        selectedSize === size
                          ? 'bg-black text-white border-black'
                          : 'bg-white text-gray-700 border-gray-200 hover:border-black'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                {sizeError && <p className="mt-2 text-xs text-red-500 font-medium">Vui lòng chọn kích cỡ</p>}
              </div>
            )}

            {/* Add to cart + Buy now — luôn stack dọc trên mobile */}
            <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 mb-4 sm:mb-6">
              <button
                onClick={handleAddToCart}
                className="flex-1 bg-black text-white text-xs sm:text-sm font-black uppercase tracking-widest py-3 sm:py-4 rounded-full hover:bg-gray-800 active:scale-[0.98] transition-all"
              >
                Thêm vào giỏ
              </button>
              <button
                onClick={handleAddToCart}
                className="flex-1 bg-white text-black text-xs sm:text-sm font-black uppercase tracking-widest py-3 sm:py-4 rounded-full border-2 border-black hover:bg-gray-50 active:scale-[0.98] transition-all"
              >
                Mua ngay
              </button>
            </div>

            {/* Voucher có sẵn — thu thập */}
            {vouchers.length > 0 && (
              <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-amber-50 border border-amber-200 rounded-xl">
                <div className="flex items-center gap-2 mb-2 sm:mb-3">
                  <Ticket className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600" />
                  <p className="text-xs sm:text-sm font-bold text-amber-700 uppercase tracking-wider">Voucher có thể thu thập</p>
                </div>
                <div className="flex flex-col gap-2">
                  {vouchers.map((v) => {
                    const claimed = claimedIds.has(v.id)
                    return (
                      <div
                        key={v.id}
                        className="flex items-center justify-between gap-3 bg-white rounded-lg px-3 py-2 border border-dashed border-amber-300"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono text-xs sm:text-sm font-bold text-red-600">{v.code}</span>
                            <span className="text-xs font-bold bg-red-500 text-white px-2 py-0.5 rounded">
                              {v.discount_type === 'percent' ? `-${v.discount_value}%` : `-${formatVND(v.discount_value)}`}
                            </span>
                          </div>
                          {v.description && (
                            <p className="text-[11px] sm:text-xs text-gray-500 mt-0.5 line-clamp-1">{v.description}</p>
                          )}
                          {v.min_order > 0 && (
                            <p className="text-[10px] sm:text-[11px] text-gray-400">Đơn từ {formatVND(v.min_order)}</p>
                          )}
                        </div>
                        <button
                          onClick={() => handleClaimVoucher(v.id)}
                          disabled={claimed || claimingId === v.id}
                          className={`shrink-0 text-xs font-bold px-3 py-1.5 rounded-full transition-all ${
                            claimed
                              ? 'bg-emerald-50 text-emerald-700 cursor-default'
                              : 'bg-black text-white hover:bg-gray-800 active:scale-95'
                          } disabled:opacity-60`}
                        >
                          {claimed ? (
                            <span className="inline-flex items-center gap-1"><Check className="w-3 h-3" /> Đã có</span>
                          ) : (
                            claimingId === v.id ? '...' : 'Thu thập'
                          )}
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {[
                { icon: '🔄', text: 'Đổi trả 60 ngày' },
                { icon: '🚚', text: 'Freeship từ 200K' },
                { icon: '✅', text: 'Hàng chính hãng' },
              ].map(({ icon, text }) => (
                <div key={text} className="flex flex-col items-center text-center p-2 sm:p-3 bg-gray-50 rounded-lg sm:rounded-xl">
                  <span className="text-base sm:text-lg mb-0.5 sm:mb-1">{icon}</span>
                  <span className="text-[10px] sm:text-[11px] text-gray-500 font-medium leading-tight">{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ═══════════ SECTION 2: Mô tả sản phẩm ═══════════ */}
        <section className="mt-10 sm:mt-16">
          <h2 className="text-base sm:text-xl font-black text-black mb-4 sm:mb-6 uppercase tracking-wide">Mô tả sản phẩm</h2>

          {/* Feature icons */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
            {[
              { icon: Wind, label: 'Thoáng khí', desc: 'Chất liệu thoáng mát, thấm hút mồ hôi' },
              { icon: Shield, label: 'Khử mùi', desc: 'Công nghệ kháng khuẩn, khử mùi' },
              { icon: Droplets, label: 'Thấm hút', desc: 'Thấm hút mồ hôi nhanh chóng' },
              { icon: Leaf, label: 'Thân thiện', desc: 'Chất liệu thân thiện với da' },
            ].map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex flex-col items-center text-center p-3 sm:p-5 bg-gray-50 rounded-xl sm:rounded-2xl">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white rounded-lg sm:rounded-xl flex items-center justify-center mb-2 sm:mb-3 shadow-sm">
                  <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-gray-700" />
                </div>
                <p className="text-xs sm:text-sm font-bold text-gray-800 mb-0.5 sm:mb-1">{label}</p>
                <p className="text-[11px] sm:text-xs text-gray-500 leading-snug">{desc}</p>
              </div>
            ))}
          </div>

          {/* Description text */}
          {product.description && (
            <div className="bg-gray-50 rounded-xl sm:rounded-2xl p-4 sm:p-8">
              <p className={`text-xs sm:text-sm text-gray-600 leading-relaxed ${!showFullDesc ? 'line-clamp-4' : ''}`}>
                {product.description}
              </p>
              <button
                onClick={() => setShowFullDesc(!showFullDesc)}
                className="mt-3 flex items-center gap-1 text-xs sm:text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors"
              >
                {showFullDesc ? 'Thu gọn' : 'Xem thêm'}
                {showFullDesc ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
          )}

          {/* Product image large */}
          {product.image_url && (
            <div className="mt-6 sm:mt-8 rounded-xl sm:rounded-2xl overflow-hidden">
              <img src={product.image_url} alt={product.name} className="w-full max-h-[300px] sm:max-h-[500px] object-cover" />
            </div>
          )}
        </section>

        {/* ═══════════ SECTION 3: Đánh giá ═══════════ */}
        <section className="mt-10 sm:mt-16">
          <h2 className="text-base sm:text-xl font-black text-black mb-4 sm:mb-6 uppercase tracking-wide">
            Đánh giá sản phẩm ({reviews.length})
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-8">
            {/* Left: Rating summary */}
            <div className="bg-gray-50 rounded-xl sm:rounded-2xl p-4 sm:p-6 text-center">
              <p className="text-4xl sm:text-5xl font-black text-black mb-2">{reviews.length > 0 ? avgRating : '—'}</p>
              <StarRating rating={Math.round(avgRating)} size="w-5 h-5" />
              <p className="text-sm text-gray-500 mt-2">{reviews.length} đánh giá</p>

              <div className="mt-5 space-y-2">
                {ratingCounts.map(({ star, count }) => (
                  <div key={star} className="flex items-center gap-2 text-sm">
                    <span className="w-3 text-gray-500 font-medium">{star}</span>
                    <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                    <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-yellow-400 h-full rounded-full transition-all"
                        style={{ width: reviews.length > 0 ? `${(count / reviews.length) * 100}%` : '0%' }}
                      />
                    </div>
                    <span className="w-6 text-right text-gray-400 text-xs">{count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Review list + form */}
            <div className="lg:col-span-2">
              {/* Submit review form */}
              <div className="bg-gray-50 rounded-xl sm:rounded-2xl p-4 sm:p-6 mb-4 sm:mb-6">
                <h3 className="text-sm font-bold text-gray-700 mb-4">Viết đánh giá của bạn</h3>
                {isLoggedIn ? (
                  <form onSubmit={handleSubmitReview} className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-500 mb-2">Chọn số sao:</p>
                      <StarRating rating={reviewRating} size="w-7 h-7" interactive onChange={setReviewRating} />
                    </div>
                    <textarea
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Chia sẻ cảm nhận của bạn về sản phẩm..."
                      rows={3}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 placeholder-gray-400 outline-none focus:border-black transition-colors resize-none"
                    />
                    <button
                      type="submit"
                      disabled={reviewSubmitting}
                      className="bg-black text-white text-sm font-bold px-6 py-3 rounded-full hover:bg-gray-800 active:scale-[0.98] transition-all disabled:opacity-50"
                    >
                      {reviewSubmitting ? 'Đang gửi...' : 'Gửi đánh giá'}
                    </button>
                    {reviewError && (
                      <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                        {reviewError}
                      </p>
                    )}
                  </form>
                ) : (
                  <button
                    onClick={openAuthModal}
                    className="w-full bg-gray-200 text-gray-600 text-sm font-semibold py-3 rounded-full hover:bg-gray-300 transition-colors"
                  >
                    Vui lòng đăng nhập để đánh giá
                  </button>
                )}
              </div>

              {/* Review list */}
              {reviews.length === 0 ? (
                <p className="text-center text-gray-400 text-sm py-8">Chưa có đánh giá nào. Hãy là người đầu tiên!</p>
              ) : (
                <div className="space-y-3 sm:space-y-4">
                  {reviews.map((r) => (
                    <div key={r.id} className="bg-white border border-gray-100 rounded-xl sm:rounded-2xl p-4 sm:p-5">
                      <div className="flex items-center justify-between mb-2 gap-2">
                        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                          <div className="w-8 h-8 sm:w-9 sm:h-9 bg-black text-white rounded-full flex items-center justify-center text-sm font-bold shrink-0">
                            {r.user_name?.charAt(0)?.toUpperCase() || 'U'}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-bold text-gray-800 truncate">{r.user_name}</p>
                            <p className="text-[11px] sm:text-xs text-gray-400">{formatDate(r.created_at)}</p>
                          </div>
                        </div>
                        <StarRating rating={r.rating} size="w-3.5 h-3.5" />
                      </div>
                      {r.comment && <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mt-2">{r.comment}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ═══════════ SECTION 4: Gợi ý sản phẩm ═══════════ */}
        {related.length > 0 && (
          <section className="mt-10 sm:mt-16 mb-6 sm:mb-8">
            <h2 className="text-base sm:text-xl font-black text-black mb-4 sm:mb-6 uppercase tracking-wide">Gợi ý cho bạn</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {related.map((p) => (
                <Link key={p.id} to={`/product/${p.id}`} className="group">
                  <div className="aspect-[3/4] bg-gray-100 rounded-xl sm:rounded-2xl overflow-hidden mb-2 sm:mb-3">
                    <img
                      src={p.image_url || 'https://via.placeholder.com/400x533?text=No+Image'}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-gray-700 group-hover:text-black transition-colors line-clamp-2">{p.name}</p>
                  <p className="text-xs sm:text-sm font-bold text-black mt-0.5 sm:mt-1">{formatVND(p.price)}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      <SizeGuideModal
        isOpen={isSizeModalOpen}
        onClose={() => setIsSizeModalOpen(false)}
      />
    </main>
  )
}
