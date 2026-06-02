import { useState, useRef, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, User, ShoppingBag, Menu, X } from 'lucide-react'
import useCartStore from '../../store/useCartStore'
import useAuthStore from '../../store/useAuthStore'
import { API_URL } from '../../utils/api'

// Helper: convert label to slug for subcategory URL
const toSlug = (str) =>
  str.toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd').replace(/Đ/g, 'd')
    .replace(/[()]/g, '').replace(/\s+/g, '-').replace(/&/g, '').replace(/-+/g, '-').trim()

const NAV_LINKS = [
  { label: 'NEW', href: '/new' },
  {
    label: 'NAM', href: '/category/nam',
    category: 'nam',
    mega: [
      { title: 'ÁO NAM', items: ['Áo Tanktop', 'Áo Thun', 'Áo Thể Thao', 'Áo Polo', 'Áo Sơ Mi', 'Áo Dài Tay', 'Áo Sweater', 'Áo Khoác', 'Áo Thun Graphic'] },
      { title: 'QUẦN NAM', items: ['Quần Short', 'Quần Jogger', 'Quần Thể Thao', 'Quần Dài', 'Quần Pants', 'Quần Jean', 'Quần Kaki', 'Quần Bơi'] },
      { title: 'QUẦN LÓT NAM', items: ['Brief (Tam giác)', 'Trunk (Boxer)', 'Boxer Brief (Boxer dài)', 'Long Leg', 'Short mặc nhà'] },
      { title: 'PHỤ KIỆN', items: ['Tất cả phụ kiện', 'Tất (Vớ)', 'Mũ & Nón'] },
    ],
  },
  {
    label: 'NỮ', href: '/category/nu',
    category: 'nu',
    mega: [
      { title: 'ÁO NỮ', items: ['Sport Bra', 'Croptop', 'Áo Polo', 'Áo Thun', 'Áo Khoác'] },
      { title: 'QUẦN & VÁY', items: ['Legging', 'Quần Short', 'Quần Biker', 'Váy Thể Thao'] },
      { title: 'PHỤ KIỆN', items: ['Tất cả phụ kiện'] },
    ],
  },
  {
    label: 'THỂ THAO', href: '/category/the-thao',
    category: 'the-thao',
    mega: [
      { title: 'THEO NHU CẦU', items: ['Chạy Bộ', 'Tập Gym', 'Yoga', 'Pickleball', 'Bơi Lội'] },
      { title: 'ĐỒ LÓT', items: ['Brief', 'Trunk', 'Boxer Brief'] },
      { title: 'ĐỒ THỂ THAO', items: ['Áo Thể Thao', 'Quần Thể Thao', 'Set Thể Thao'] },
      { title: 'MẶC HÀNG NGÀY', items: ['Áo Thun', 'Quần Jogger', 'Quần Short'] },
    ],
  },
  {
    label: 'PHỤ KIỆN', href: '/category/phu-kien',
    category: 'phu-kien',
    mega: [
      { title: 'PHỤ KIỆN', items: ['Tất (Vớ)', 'Mũ & Nón', 'Túi & Balo', 'Khăn', 'Thắt Lưng'] },
    ],
  },
  { label: 'SALE', href: '/sale', accent: true },
]

const formatVND = (price) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)

export default function Header() {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const [mobileSubMenu, setMobileSubMenu] = useState(null)
  const [userDropdown, setUserDropdown] = useState(false)
  const dropdownRef = useRef(null)

  // Search state
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searchOpen, setSearchOpen] = useState(false)
  const searchRef = useRef(null)
  const mobileSearchRef = useRef(null)
  const debounceRef = useRef(null)

  const { cartItems, toggleCart } = useCartStore()
  const { isLoggedIn, toggleAuthModal, logout } = useAuthStore()
  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setUserDropdown(false)
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false)
      }
      if (mobileSearchRef.current && !mobileSearchRef.current.contains(e.target)) {
        setMobileSearchOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  // Debounced search
  const handleSearchChange = useCallback((value) => {
    setSearchQuery(value)
    if (debounceRef.current) clearTimeout(debounceRef.current)

    if (!value.trim()) {
      setSearchResults([])
      setSearchOpen(false)
      return
    }

    debounceRef.current = setTimeout(() => {
      fetch(`${API_URL}/products/search?q=${encodeURIComponent(value)}`)
        .then((res) => res.json())
        .then((data) => {
          setSearchResults(data)
          setSearchOpen(true)
        })
        .catch((err) => console.error('Lỗi tìm kiếm:', err))
    }, 300)
  }, [])

  const handleResultClick = (productId) => {
    setSearchQuery('')
    setSearchResults([])
    setSearchOpen(false)
    navigate(`/product/${productId}`)
  }

  const handleUserClick = () => {
    if (isLoggedIn) {
      setUserDropdown((prev) => !prev)
    } else {
      toggleAuthModal()
    }
  }

  // Search dropdown component (reused for desktop & mobile)
  const SearchDropdown = () => {
    if (!searchOpen || searchResults.length === 0) return null
    return (
      <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50 max-h-80 overflow-y-auto">
        {searchResults.map((item) => (
          <button
            key={item.id}
            onClick={() => handleResultClick(item.id)}
            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left"
          >
            {/* Thumbnail */}
            <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden shrink-0">
              {item.image_url ? (
                <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Search className="w-4 h-4 text-gray-300" />
                </div>
              )}
            </div>
            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-700 font-medium truncate">{item.name}</p>
              <p className="text-sm font-bold text-black">{formatVND(item.price)}</p>
            </div>
          </button>
        ))}
      </div>
    )
  }

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-200">
      {/* Announcement bar */}
      <div className="bg-black text-white text-[11px] text-center py-2 tracking-widest font-medium">
        MIỄN PHÍ VẬN CHUYỂN ĐƠN TỪ 200K &nbsp;|&nbsp; ĐỔI TRẢ 60 NGÀY MIỄN PHÍ
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* ── LEFT: Logo ── */}
          <Link to="/" className="text-2xl font-black tracking-tight text-black select-none shrink-0">
            HIHI
          </Link>

          {/* ── CENTER: Desktop Nav ── */}
          <nav className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((link) => (
              <div
                key={link.label}
                className="relative group"
              >
                <Link
                  to={link.href}
                  className={`text-[13px] font-bold tracking-wide transition-colors duration-150 py-5 inline-block ${
                    link.accent
                      ? 'text-red-500 hover:text-red-600'
                      : 'text-gray-700 hover:text-black'
                  }`}
                >
                  {link.accent && (
                    <span className="text-[10px] text-red-500 font-bold block -mb-1 leading-none">-50%</span>
                  )}
                  {link.label}
                </Link>

                {/* Mega menu */}
                {link.mega && (
                  <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-200 absolute top-full left-1/2 -translate-x-1/2 pt-0">
                    <div className="bg-white rounded-xl shadow-2xl border border-gray-100 p-8 flex gap-8 min-w-[500px] max-w-[820px]">
                      {/* Columns */}
                      <div className="flex gap-8 flex-1">
                        {link.mega.map((col) => (
                          <div key={col.title} className="min-w-[140px]">
                            <h4 className="text-xs font-black text-black tracking-wider mb-3 uppercase">{col.title}</h4>
                            <ul className="space-y-2">
                              {col.items.map((item) => (
                                <li key={item}>
                                  <Link
                                    to={`/category/${link.category}?sub=${toSlug(item)}`}
                                    className="text-sm text-gray-600 hover:text-black hover:font-medium transition-colors whitespace-nowrap"
                                  >
                                    {item}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                      {/* Images */}
                      {link.images && (
                        <div className="flex gap-3 shrink-0">
                          {link.images.map((img, i) => (
                            <Link key={i} to={link.href} className="block w-[160px] h-[200px] rounded-lg overflow-hidden hover:opacity-90 transition-opacity">
                              <img src={img.src} alt={img.alt} className="w-full h-full object-cover" />
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </nav>

          {/* ── RIGHT: Actions ── */}
          <div className="flex items-center gap-2 sm:gap-4">

            {/* Desktop search bar */}
            <div className="hidden sm:block relative" ref={searchRef}>
              <div className="flex items-center bg-gray-100 rounded-full px-4 py-2 gap-2 w-48 lg:w-56 focus-within:w-72 focus-within:ring-2 focus-within:ring-black/10 transition-all duration-300">
                <input
                  type="text"
                  placeholder="Tìm kiếm..."
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  onFocus={() => { if (searchResults.length > 0) setSearchOpen(true) }}
                  className="bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none w-full"
                />
                <Search className="w-4 h-4 text-gray-400 shrink-0" />
              </div>
              <SearchDropdown />
            </div>

            {/* Mobile search icon */}
            <div className="sm:hidden relative" ref={mobileSearchRef}>
              <button
                aria-label="Tìm kiếm"
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                onClick={() => setMobileSearchOpen((v) => !v)}
              >
                <Search className="w-5 h-5 text-gray-700" />
              </button>
              {mobileSearchOpen && (
                <div className="absolute right-0 top-full mt-2 w-[calc(100vw-2rem)] max-w-sm bg-white rounded-xl shadow-xl border border-gray-100 p-3 z-50">
                  <div className="flex items-center bg-gray-100 rounded-full px-4 py-2.5 gap-2">
                    <input
                      type="text"
                      placeholder="Tìm kiếm..."
                      value={searchQuery}
                      onChange={(e) => handleSearchChange(e.target.value)}
                      autoFocus
                      className="bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none w-full"
                    />
                    <Search className="w-4 h-4 text-gray-400 shrink-0" />
                  </div>
                  <div className="relative">
                    <SearchDropdown />
                  </div>
                </div>
              )}
            </div>

            {/* User */}
            <div className="relative" ref={dropdownRef}>
              <button
                aria-label="Tài khoản"
                onClick={handleUserClick}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <User className="w-5 h-5 text-gray-700" />
              </button>

              {/* Dropdown (logged in) */}
              {userDropdown && isLoggedIn && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">
                  <button
                    onClick={() => { setUserDropdown(false); navigate('/profile') }}
                    className="block w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Thông tin tài khoản
                  </button>
                  <button
                    onClick={() => { setUserDropdown(false); navigate('/profile?tab=orders') }}
                    className="block w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Lịch sử mua hàng
                  </button>
                  <div className="border-t border-gray-100 my-1" />
                  <button
                    onClick={() => { logout(); setUserDropdown(false); navigate('/') }}
                    className="block w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-gray-50 transition-colors"
                  >
                    Đăng xuất
                  </button>
                </div>
              )}
            </div>

            {/* Cart */}
            <button
              aria-label="Giỏ hàng"
              onClick={toggleCart}
              className="relative p-2 rounded-full hover:bg-gray-100 transition-colors"
            >
              <ShoppingBag className="w-5 h-5 text-gray-700" />
              {totalCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-black text-white text-[10px] font-bold min-w-[18px] min-h-[18px] rounded-full flex items-center justify-center">
                  {totalCount > 9 ? '9+' : totalCount}
                </span>
              )}
            </button>

            {/* Mobile hamburger */}
            <button
              aria-label="Menu"
              className="lg:hidden p-2 rounded-full hover:bg-gray-100 transition-colors"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav Dropdown */}
      {menuOpen && (
        <nav className="lg:hidden border-t border-gray-100 bg-white">
          {/* Mobile search */}
          <div className="sm:hidden relative mx-4 mt-3 mb-1">
            <div className="flex items-center bg-gray-100 rounded-full px-4 py-2.5 gap-2">
              <input
                type="text"
                placeholder="Tìm kiếm..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none w-full"
              />
              <Search className="w-4 h-4 text-gray-400 shrink-0" />
            </div>
            <SearchDropdown />
          </div>

          {NAV_LINKS.map((link) => (
            <div key={link.label}>
              <div className="flex items-center justify-between">
                <Link
                  to={link.href}
                  onClick={() => { if (!link.mega) setMenuOpen(false) }}
                  className={`flex-1 block px-6 py-3 text-sm font-bold tracking-wide ${
                    link.accent
                      ? 'text-red-500 hover:bg-red-50'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {link.label}
                </Link>
                {link.mega && (
                  <button
                    onClick={() => setMobileSubMenu(mobileSubMenu === link.label ? null : link.label)}
                    className="px-4 py-3 text-gray-400 hover:text-black transition-colors"
                    aria-label={`Mở danh mục ${link.label}`}
                  >
                    <svg className={`w-4 h-4 transition-transform duration-200 ${mobileSubMenu === link.label ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                )}
              </div>
              {/* Expandable subcategories */}
              {link.mega && mobileSubMenu === link.label && (
                <div className="bg-gray-50 px-6 py-3 space-y-4">
                  {link.mega.map((col) => (
                    <div key={col.title}>
                      <p className="text-xs font-black text-gray-400 uppercase tracking-wider mb-2">{col.title}</p>
                      <div className="flex flex-wrap gap-2">
                        {col.items.map((item) => (
                          <Link
                            key={item}
                            to={`/category/${link.category}?sub=${toSlug(item)}`}
                            onClick={() => setMenuOpen(false)}
                            className="text-sm text-gray-600 hover:text-black bg-white px-3 py-1.5 rounded-full border border-gray-200 hover:border-black transition-colors"
                          >
                            {item}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Mobile auth */}
          {!isLoggedIn && (
            <button
              onClick={() => { toggleAuthModal(); setMenuOpen(false) }}
              className="block w-full text-left px-6 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50 border-t border-gray-100"
            >
              Đăng nhập / Đăng ký
            </button>
          )}
        </nav>
      )}
    </header>
  )
}
