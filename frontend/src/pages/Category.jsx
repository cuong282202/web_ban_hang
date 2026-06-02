import { useState, useEffect } from 'react'
import { useSearchParams, useParams, Link } from 'react-router-dom'
import { ChevronDown, ChevronUp, SlidersHorizontal, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { API_URL } from '../utils/api'

const formatVND = (price) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)

const SUBCATEGORIES = {
  nam: [
    { label: 'Tất cả', value: '' },
    { label: 'Áo Thun', value: 'ao-thun' },
    { label: 'Áo Polo', value: 'ao-polo' },
    { label: 'Áo Sơ Mi', value: 'ao-so-mi' },
    { label: 'Áo Khoác', value: 'ao-khoac' },
    { label: 'Áo Tanktop', value: 'ao-tanktop' },
    { label: 'Áo Dài Tay', value: 'ao-dai-tay' },
    { label: 'Áo Sweater', value: 'ao-sweater' },
    { label: 'Quần Short', value: 'quan-short' },
    { label: 'Quần Jogger', value: 'quan-jogger' },
    { label: 'Quần Jean', value: 'quan-jean' },
    { label: 'Quần Kaki', value: 'quan-kaki' },
    { label: 'Quần Dài', value: 'quan-dai' },
  ],
  nu: [
    { label: 'Tất cả', value: '' },
    { label: 'Sport Bra', value: 'sport-bra' },
    { label: 'Croptop', value: 'croptop' },
    { label: 'Áo Polo', value: 'ao-polo' },
    { label: 'Áo Thun', value: 'ao-thun' },
    { label: 'Áo Khoác', value: 'ao-khoac' },
    { label: 'Legging', value: 'legging' },
    { label: 'Quần Short', value: 'quan-short' },
    { label: 'Váy Thể Thao', value: 'vay-the-thao' },
  ],
  'the-thao': [
    { label: 'Tất cả', value: '' },
    { label: 'Chạy Bộ', value: 'chay-bo' },
    { label: 'Tập Gym', value: 'tap-gym' },
    { label: 'Yoga', value: 'yoga' },
    { label: 'Pickleball', value: 'pickleball' },
  ],
  'phu-kien': [
    { label: 'Tất cả', value: '' },
    { label: 'Tất (Vớ)', value: 'tat' },
    { label: 'Mũ & Nón', value: 'mu-non' },
    { label: 'Túi & Balo', value: 'tui-balo' },
  ],
}

const CATEGORY_NAMES = {
  nam: 'NAM',
  nu: 'NỮ',
  'the-thao': 'THỂ THAO',
  'phu-kien': 'PHỤ KIỆN',
}

const PRICE_RANGES = [
  { label: 'Tất cả', min: 0, max: 0 },
  { label: 'Dưới 200.000đ', min: 0, max: 200000 },
  { label: '200.000đ - 400.000đ', min: 200000, max: 400000 },
  { label: '400.000đ - 600.000đ', min: 400000, max: 600000 },
  { label: 'Trên 600.000đ', min: 600000, max: 0 },
]

const SORT_OPTIONS = [
  { label: 'Mới nhất', value: 'newest' },
  { label: 'Giá tăng dần', value: 'price-asc' },
  { label: 'Giá giảm dần', value: 'price-desc' },
]

export default function Category() {
  const { category } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()

 const subcategory = searchParams.get('sub') || ''
  const sort = searchParams.get('sort') || 'newest'
  const priceIdx = parseInt(searchParams.get('price') || '0')
  const currentPage = parseInt(searchParams.get('page') || '1') // THÊM DÒNG NÀY

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [mobileFilter, setMobileFilter] = useState(false)
  const [totalPages, setTotalPages] = useState(1) // THÊM DÒNG NÀY
  // Collapsible sections
  const [openSections, setOpenSections] = useState({ category: true, price: true })
  const toggleSection = (key) => setOpenSections((s) => ({ ...s, [key]: !s[key] }))

  const subs = SUBCATEGORIES[category] || []
  const categoryName = CATEGORY_NAMES[category] || category
  const currentSubLabel = subs.find((s) => s.value === subcategory)?.label || 'Tất cả'

useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams()
    params.set('category', category)
    if (subcategory) params.set('subcategory', subcategory)
    if (sort) params.set('sort', sort)
    const range = PRICE_RANGES[priceIdx]
    if (range && range.min > 0) params.set('minPrice', range.min)
    if (range && range.max > 0) params.set('maxPrice', range.max)
    
    params.set('page', currentPage)
    params.set('limit', 12)

    fetch(`${API_URL}/products/filter?${params}`)
      .then((r) => r.json())
      .then((res) => { 
        if (res && res.data) {
          setProducts(res.data)
          setTotalPages(res.pagination?.totalPages || 1)
        } else {
          setProducts(Array.isArray(res) ? res : [])
          setTotalPages(1)
        }
        setLoading(false) 
      })
      .catch(() => setLoading(false))
  }, [category, subcategory, sort, priceIdx, currentPage])

const updateParam = (key, value) => {
    const p = new URLSearchParams(searchParams)
    if (!value || value === '0') p.delete(key)
    else p.set(key, value)
    
    if (key !== 'page') p.set('page', '1') // THÊM DÒNG NÀY ĐỂ RESET VỀ TRANG 1 KHI ĐỔI BỘ LỌC
    
    setSearchParams(p)
  }

  // Sidebar filter content (shared between desktop and mobile)
  const FilterSidebar = () => (
    <div className="space-y-6">
      {/* Subcategory filter */}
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
            {subs.map((s) => (
              <li key={s.value}>
                <button
                  onClick={() => { updateParam('sub', s.value); setMobileFilter(false) }}
                  className={`text-sm w-full text-left py-1 px-2 rounded-md transition-colors ${
                    subcategory === s.value
                      ? 'text-black font-bold bg-gray-100'
                      : 'text-gray-600 hover:text-black hover:bg-gray-50'
                  }`}
                >
                  {s.label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Price filter */}
      <div>
        <button
          onClick={() => toggleSection('price')}
          className="flex items-center justify-between w-full text-sm font-bold text-black uppercase tracking-wider pb-2 border-b border-gray-200"
        >
          Khoảng giá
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

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
          <Link to="/" className="hover:text-black transition-colors">Trang chủ</Link>
          <span>/</span>
          <span className="font-semibold text-black">{categoryName}</span>
          {subcategory && (
            <>
              <span>/</span>
              <span className="text-black">{currentSubLabel}</span>
            </>
          )}
        </div>

        {/* Title */}
        <h1 className="text-2xl sm:text-3xl font-black text-black mb-6 uppercase">
          {subcategory ? currentSubLabel : categoryName}
        </h1>

        {/* Sort + mobile filter button */}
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

          <span className="text-sm text-gray-500">{products.length} sản phẩm</span>
        </div>

        <div className="flex gap-8">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block w-56 shrink-0">
            <FilterSidebar />
          </aside>

          {/* Product grid */}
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
            ) : products.length === 0 ? (
              <div className="text-center py-20 text-gray-400">
                <p className="text-lg font-semibold">Không tìm thấy sản phẩm</p>
                <p className="text-sm mt-1">Thử thay đổi bộ lọc hoặc chọn danh mục khác</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {products.map((p) => (
                  <Link
                    key={p.id}
                    to={`/product/${p.id}`}
                    className="group"
                  >
                    <div className="relative aspect-[3/4] bg-gray-100 rounded-xl overflow-hidden">
                      <img
                        src={p.image_url || 'https://via.placeholder.com/400x533?text=No+Image'}
                        alt={p.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {p.stock <= 5 && p.stock > 0 && (
                        <span className="absolute top-2 left-2 bg-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                          Sắp hết
                        </span>
                      )}
                    </div>
                    <div className="mt-3">
                      <p className="text-sm text-gray-700 font-medium line-clamp-2 group-hover:text-black transition-colors">
                        {p.name}
                      </p>
                      <p className="text-sm font-bold text-black mt-1">{formatVND(p.price)}</p>
                    </div>
                  </Link>
                ))}
          </div>
            )}
            
      {/* THÊM BỘ NÚT CHUYỂN TRANG MỚI (CHUẨN E-COMMERCE) */}
            {!loading && totalPages > 1 && (
              <div className="flex justify-center items-center mt-12 pt-8 border-t border-gray-100">
                <div className="flex items-center gap-2">
                  
                  {/* Nút Lùi */}
                  <button 
                    className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 hover:border-black hover:text-black disabled:opacity-30 disabled:hover:border-gray-200 disabled:hover:text-gray-500 transition-all"
                    disabled={currentPage === 1}
                    onClick={() => { updateParam('page', currentPage - 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  {/* Render Danh sách các nút số trang */}
                  {Array.from({ length: totalPages }).map((_, index) => {
                    const pageNumber = index + 1;
                    const isActive = pageNumber === currentPage;
                    
                    return (
                      <button
                        key={pageNumber}
                        onClick={() => {
                          if (!isActive) {
                            updateParam('page', pageNumber);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }
                        }}
                        className={`w-10 h-10 flex items-center justify-center rounded-full text-sm font-semibold transition-all ${
                          isActive
                            ? 'bg-black text-white shadow-md cursor-default' // Trang hiện tại: Nền đen chữ trắng
                            : 'border border-gray-200 bg-white text-gray-600 hover:border-black hover:text-black' // Các trang khác
                        }`}
                      >
                        {pageNumber}
                      </button>
                    );
                  })}

                  {/* Nút Tiến */}
                  <button 
                    className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 hover:border-black hover:text-black disabled:opacity-30 disabled:hover:border-gray-200 disabled:hover:text-gray-500 transition-all"
                    disabled={currentPage === totalPages}
                    onClick={() => { updateParam('page', currentPage + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>

                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filter overlay */}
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
