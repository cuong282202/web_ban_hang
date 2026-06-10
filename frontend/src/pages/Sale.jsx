import { useState, useEffect, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Tag, ChevronDown, ChevronUp, SlidersHorizontal, X } from 'lucide-react'
import { API_URL } from '../utils/api'

const formatVND = (price) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)

const CATEGORIES = [
  { label: 'Tất cả', value: '' },
  { label: 'Nam', value: 'nam' },
  { label: 'Nữ', value: 'nu' },
  { label: 'Thể thao', value: 'the-thao' },
  { label: 'Phụ kiện', value: 'phu-kien' },
]

const PRICE_RANGES = [
  { label: 'Tất cả', min: 0, max: 0 },
  { label: 'Dưới 200.000đ', min: 0, max: 200000 },
  { label: '200.000đ - 400.000đ', min: 200000, max: 400000 },
  { label: '400.000đ - 600.000đ', min: 400000, max: 600000 },
  { label: 'Trên 600.000đ', min: 600000, max: 0 },
]

const SORT_OPTIONS = [
  { label: 'Giảm nhiều nhất', value: 'discount-desc' },
  { label: 'Giá tăng dần',     value: 'price-asc' },
  { label: 'Giá giảm dần',     value: 'price-desc' },
  { label: 'Mới nhất',         value: 'newest' },
]

export default function Sale() {
  const [searchParams, setSearchParams] = useSearchParams()
  const selectedCat = searchParams.get('cat') || ''
  const sort = searchParams.get('sort') || 'discount-desc'
  const priceIdx = parseInt(searchParams.get('price') || '0')

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [mobileFilter, setMobileFilter] = useState(false)
  const [openSections, setOpenSections] = useState({ category: true, price: true })

  const toggleSection = (key) => setOpenSections((s) => ({ ...s, [key]: !s[key] }))

  useEffect(() => {
    setLoading(true)
    fetch(`${API_URL}/products/discounted`)
      .then((r) => r.json())
      .then((data) => { setProducts(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  // Lọc + sắp xếp client-side. So sánh giá đã giảm với khoảng giá đang chọn.
  const filtered = useMemo(() => {
    let list = products.map((p) => ({
      ...p,
      _salePrice: Math.round(p.price * (100 - (p.discount_percent || 0)) / 100),
    }))

    if (selectedCat) list = list.filter((p) => p.category === selectedCat)

    const range = PRICE_RANGES[priceIdx]
    if (range && range.min > 0) list = list.filter((p) => p._salePrice >= range.min)
    if (range && range.max > 0) list = list.filter((p) => p._salePrice <= range.max)

    switch (sort) {
      case 'price-asc':      list.sort((a, b) => a._salePrice - b._salePrice); break
      case 'price-desc':     list.sort((a, b) => b._salePrice - a._salePrice); break
      case 'newest':         list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)); break
      case 'discount-desc':
      default:               list.sort((a, b) => (b.discount_percent || 0) - (a.discount_percent || 0))
    }
    return list
  }, [products, selectedCat, sort, priceIdx])

  const updateParam = (key, value) => {
    const p = new URLSearchParams(searchParams)
    if (!value || value === '0') p.delete(key)
    else p.set(key, value)
    setSearchParams(p)
  }

  const FilterSidebar = () => (
    <div className="space-y-6">
      <div>
        <button
          onClick={() => toggleSection('category')}
          className="flex items-center justify-between w-full text-sm font-bold text-black uppercase tracking-wider pb-2 border-b border-gray-200"
        >
          Danh mục
          {openSections.category ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {openSections.category && (
          <ul className="mt-3 space-y-1.5">
            {CATEGORIES.map((c) => (
              <li key={c.value}>
                <button
                  onClick={() => { updateParam('cat', c.value); setMobileFilter(false) }}
                  className={`text-sm w-full text-left py-1 px-2 rounded-md transition-colors ${
                    selectedCat === c.value
                      ? 'text-black font-bold bg-gray-100'
                      : 'text-gray-600 hover:text-black hover:bg-gray-50'
                  }`}
                >
                  {c.label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <button
          onClick={() => toggleSection('price')}
          className="flex items-center justify-between w-full text-sm font-bold text-black uppercase tracking-wider pb-2 border-b border-gray-200"
        >
          Khoảng giá (sau giảm)
          {openSections.price ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {openSections.price && (
          <ul className="mt-3 space-y-1.5">
            {PRICE_RANGES.map((r, i) => (
              <li key={i}>
                <button
                  onClick={() => { updateParam('price', String(i)); setMobileFilter(false) }}
                  className={`text-sm w-full text-left py-1 px-2 rounded-md transition-colors ${
                    priceIdx === i
                      ? 'text-black font-bold bg-gray-100'
                      : 'text-gray-600 hover:text-black hover:bg-gray-50'
                  }`}
                >
                  {r.label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )

  return (
    <main className="flex-grow bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <Link to="/" className="hover:text-black transition-colors">Trang chủ</Link>
          <span>/</span>
          <span className="font-semibold text-red-500">SALE</span>
        </div>

        <div className="flex items-center gap-3 mb-2">
          <Tag className="w-6 h-6 sm:w-7 sm:h-7 text-red-500" />
          <h1 className="text-2xl sm:text-3xl font-black uppercase">
            <span className="text-red-500">SALE</span> — Khuyến mãi
          </h1>
        </div>
        <p className="text-sm text-gray-500 mb-6">Tổng hợp tất cả sản phẩm đang được áp dụng giảm giá.</p>

        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => setMobileFilter(true)}
            className="lg:hidden flex items-center gap-2 text-sm font-semibold text-gray-700 border border-gray-200 rounded-full px-4 py-2 hover:border-black transition-colors"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Bộ lọc
          </button>

          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500 hidden sm:inline">Sắp xếp:</span>
            <select
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="text-sm border border-gray-200 rounded-full px-4 py-2 outline-none focus:border-black transition-colors bg-white"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          <span className="text-sm text-gray-500">{filtered.length} sản phẩm</span>
        </div>

        <div className="flex gap-8">
          <aside className="hidden lg:block w-56 shrink-0">
            <FilterSidebar />
          </aside>

          <div className="flex-1">
            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="bg-gray-200 rounded-xl aspect-[3/4]" />
                    <div className="mt-3 h-4 bg-gray-200 rounded w-3/4" />
                    <div className="mt-2 h-4 bg-gray-200 rounded w-1/2" />
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-20 text-gray-400">
                <p className="text-lg font-semibold">Chưa có sản phẩm khuyến mãi</p>
                <p className="text-sm mt-1">Quản trị viên có thể thêm mức giảm giá cho sản phẩm trong trang Admin.</p>
              </div>
            ) : (
             <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {filtered.map((p) => {
                  const saved = p.price - p._salePrice
                  
                  // KIỂM TRA ĐIỀU KIỆN HẾT HÀNG (Hết kho tổng HOẶC Hết suất sale)
                  const isOutOfStock = p.stock <= 0 || (p.discount_percent > 0 && p.discount_quantity <= 0);

                  return isOutOfStock ? (
                    // ❌ GIAO DIỆN KHI HẾT HÀNG (Dùng thẻ div, không cho click, làm mờ ảnh)
                    <div key={p.id} className="group cursor-not-allowed select-none opacity-60">
                      <div className="relative aspect-[3/4] bg-gray-100 rounded-xl overflow-hidden">
                        <img
                          src={p.image_url || 'https://via.placeholder.com/400x533?text=No+Image'}
                          alt={p.name}
                          className="w-full h-full object-cover grayscale"
                        />
                        <span className="absolute top-2 left-2 bg-gray-400 text-white text-xs font-black px-2.5 py-1 rounded-full">
                          -{p.discount_percent}%
                        </span>
                        {/* Overlay chữ Hết Hàng */}
                        <div className="absolute inset-0 flex items-center justify-center bg-black/10 backdrop-blur-[1px]">
                          <span className="bg-gray-900 text-white text-xs font-bold px-3 py-1.5 rounded-md uppercase tracking-wider shadow-md">
                            Hết hàng
                          </span>
                        </div>
                      </div>
                      <div className="mt-3">
                        <p className="text-sm text-gray-500 font-medium line-clamp-2">
                          {p.name}
                        </p>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <span className="text-sm font-bold text-gray-500">{formatVND(p._salePrice)}</span>
                          <span className="text-xs text-gray-400 line-through">{formatVND(p.price)}</span>
                        </div>
                        <p className="text-[11px] text-red-400 font-semibold mt-0.5">Đã hết suất khuyến mãi</p>
                      </div>
                    </div>
                  ) : (
                    // ✅ GIAO DIỆN KHI CÒN HÀNG (Giữ nguyên thẻ Link của bạn)
                    <Link key={p.id} to={`/product/${p.id}`} className="group">
                      <div className="relative aspect-[3/4] bg-gray-100 rounded-xl overflow-hidden">
                        <img
                          src={p.image_url || 'https://via.placeholder.com/400x533?text=No+Image'}
                          alt={p.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-black px-2.5 py-1 rounded-full">
                          -{p.discount_percent}%
                        </span>
                      </div>
                      <div className="mt-3">
                        <p className="text-sm text-gray-700 font-medium line-clamp-2 group-hover:text-black transition-colors">
                          {p.name}
                        </p>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <span className="text-sm font-bold text-red-500">{formatVND(p._salePrice)}</span>
                          <span className="text-xs text-gray-400 line-through">{formatVND(p.price)}</span>
                        </div>
                        <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">Tiết kiệm {formatVND(saved)}</p>
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {mobileFilter && (
        <>
          <div className="fixed inset-0 bg-black/40 z-50" onClick={() => setMobileFilter(false)} />
          <div className="fixed top-0 left-0 h-full w-80 bg-white z-50 shadow-2xl overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold">Bộ lọc</h3>
              <button onClick={() => setMobileFilter(false)} className="p-1 hover:bg-gray-100 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterSidebar />
          </div>
        </>
      )}
    </main>
  )
}
