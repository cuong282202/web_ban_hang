import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2, X, Package, BarChart3, ClipboardList, DollarSign, ShoppingCart, Archive, CheckCircle, Clock, RefreshCcw, XCircle, Check, Ticket, ChevronLeft, ChevronRight } from 'lucide-react'
import useAuthStore from '../store/useAuthStore'
import { API_URL } from '../utils/api'

const API_PRODUCTS = `${API_URL}/products`
const API_ORDERS = `${API_URL}/orders`
const API_VOUCHERS = `${API_URL}/vouchers`

const emptyForm = { name: '', price: '', description: '', images: [], stock: '', category: 'nam', subcategory: '', sizes: [], colors: [], discount_percent: '0', discount_quantity: '' };
const PRODUCTS_PER_PAGE = 10
const ORDERS_PER_PAGE = 10

const ORDER_PERIOD_OPTIONS = [
  { value: 'all',   label: 'Tất cả' },
  { value: 'day',   label: 'Hôm nay (24h qua)' },
  { value: 'week',  label: 'Tuần này (7 ngày qua)' },
  { value: 'month', label: 'Tháng này (30 ngày qua)' },
]
const ORDER_PERIOD_DAYS = { day: 1, week: 7, month: 30 }

const AVAILABLE_SIZES  = ['S', 'M', 'L', 'XL', 'XXL']

const CATEGORY_OPTIONS = [
  { value: 'nam', label: 'Nam' },
  { value: 'nu', label: 'Nữ' },
  { value: 'the-thao', label: 'Thể thao' },
  { value: 'phu-kien', label: 'Phụ kiện' },
]

const SUBCATEGORY_OPTIONS = {
  nam: ['ao-thun', 'ao-polo', 'ao-so-mi', 'ao-khoac', 'ao-tanktop', 'ao-dai-tay', 'ao-sweater', 'ao-thun-graphic', 'quan-short', 'quan-jogger', 'quan-jean', 'quan-kaki', 'quan-dai', 'quan-boi'],
  nu: ['sport-bra', 'croptop', 'ao-polo', 'ao-thun', 'ao-khoac', 'legging', 'quan-short', 'quan-biker', 'vay-the-thao'],
  'the-thao': ['chay-bo', 'tap-gym', 'yoga', 'pickleball', 'boi-loi'],
  'phu-kien': ['tat', 'mu-non', 'tui-balo', 'khan', 'that-lung'],
}

const tabs = [
  { key: 'stats', label: 'Thống kê', icon: BarChart3 },
  { key: 'products', label: 'Quản lý Sản phẩm', icon: Package },
  { key: 'vouchers', label: 'Quản lý Voucher', icon: Ticket },
  { key: 'orders', label: 'Lịch sử Đơn hàng', icon: ClipboardList },
  { key: 'refunds', label: 'Yêu cầu hoàn tiền', icon: RefreshCcw },
]

const emptyVoucherForm = {
  code: '',
  description: '',
  discount_type: 'percent',
  discount_value: '',
  min_order: '',
  max_discount: '',
  max_uses: '',
  expires_at: '',
  is_one_time: 1
}

const STATUS_LABELS = {
  Awaiting_Payment: { label: 'Chờ thanh toán', class: 'bg-amber-50 text-amber-700' },
  Pending:          { label: 'Chờ duyệt',      class: 'bg-yellow-50 text-yellow-700' },
  Confirmed:        { label: 'Đã duyệt',       class: 'bg-blue-50 text-blue-700' },
  Completed:        { label: 'Hoàn thành',     class: 'bg-green-50 text-green-700' },
  Cancelled:        { label: 'Đã hủy',         class: 'bg-gray-100 text-gray-600' },
  Refund_Pending:   { label: 'Chờ hoàn tiền',  class: 'bg-orange-50 text-orange-700' },
  Refunded:         { label: 'Đã hoàn tiền',   class: 'bg-purple-50 text-purple-700' },
}

const formatVND = (v) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(v)

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'

// Pagination dùng chung cho products / orders / ... — rút gọn dạng "1 ... 4 5 6 ... 20" khi tổng trang > 7
function Pagination({ page, totalPages, onChange, info }) {
  if (totalPages <= 1) return null
  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-gray-50">
      <span className="text-xs text-gray-500">{info}</span>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onChange(Math.max(1, page - 1))}
          disabled={page === 1}
          className="inline-flex items-center gap-1 px-3 py-1.5 text-sm rounded-md border border-gray-200 bg-white hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Trước
        </button>
        {Array.from({ length: totalPages }).map((_, i) => {
          const p = i + 1
          const showFull = totalPages <= 7
          const isEdge = p === 1 || p === totalPages
          const isNear = Math.abs(p - page) <= 1
          if (!showFull && !isEdge && !isNear) {
            if (p === page - 2 || p === page + 2) {
              return <span key={p} className="px-2 text-gray-400 text-sm">…</span>
            }
            return null
          }
          const active = p === page
          return (
            <button
              key={p}
              onClick={() => onChange(p)}
              className={`min-w-[32px] h-8 px-2 text-sm rounded-md border transition-colors ${
                active
                  ? 'bg-black text-white border-black font-bold'
                  : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-100'
              }`}
            >
              {p}
            </button>
          )
        })}
        <button
          onClick={() => onChange(Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
          className="inline-flex items-center gap-1 px-3 py-1.5 text-sm rounded-md border border-gray-200 bg-white hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Sau <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

export default function Admin() {
  const { token } = useAuthStore()
  const authHeaders = { 'Authorization': `Bearer ${token}` }
  const [activeTab, setActiveTab] = useState('stats')
  const [revenueFilter, setRevenueFilter] = useState('all') // 'all' | 'q1' | 'q2' | 'q3' | 'custom'
  const [revenueStartDate, setRevenueStartDate] = useState('')
  const [revenueEndDate, setRevenueEndDate] = useState('')
  // Products state
  const [products, setProducts] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [editId, setEditId] = useState(null)
  const [pickedColor, setPickedColor] = useState('#000000')

  // Pagination + filter cho tab "Quản lý sản phẩm"
  const [productPage, setProductPage] = useState(1)
  const [productSort, setProductSort] = useState('newest')   // 'newest' | 'oldest'
  const [productFilter, setProductFilter] = useState('all')  // 'all' | 'nam' | 'nu' | 'the-thao' | 'phu-kien'
  const [productSearch, setProductSearch] = useState('')
  const [productStartDate, setProductStartDate] = useState('')
  const [productEndDate, setProductEndDate] = useState('')
  
  // Multi-select cho bulk action (giảm giá / xóa hàng loạt)
  const [selectedIds, setSelectedIds] = useState(() => new Set())
  const [bulkDiscount, setBulkDiscount] = useState('');
  const [bulkQuantity, setBulkQuantity] = useState('');

  // Pagination + filter cho tab "Lịch sử đơn hàng"
  const [orderPage, setOrderPage] = useState(1)
  const [orderSort, setOrderSort] = useState('newest')        // 'newest' | 'oldest'
  const [orderPeriod, setOrderPeriod] = useState('all')       // 'all' | 'day' | 'week' | 'month'

  // Stats state
  const [stats, setStats] = useState({ total_revenue: 0, total_orders: 0, total_stock: 0 })
  const [loadingStats, setLoadingStats] = useState(true)

  // Orders state
  const [orders, setOrders] = useState([])
  const [loadingOrders, setLoadingOrders] = useState(true)

  // Refund requests state
  const [refunds, setRefunds] = useState([])
  const [loadingRefunds, setLoadingRefunds] = useState(true)

  // Voucher state
  const [vouchers, setVouchers] = useState([])
  const [loadingVouchers, setLoadingVouchers] = useState(true)
  const [showVoucherForm, setShowVoucherForm] = useState(false)
  const [voucherForm, setVoucherForm] = useState(emptyVoucherForm)
  const [voucherError, setVoucherError] = useState('')

const fetchProducts = async () => {
    try {
      // Gọi limit lớn để Admin có toàn bộ dữ liệu lọc trên Frontend
      const res = await fetch(`${API_PRODUCTS}?limit=1000`)
      const result = await res.json()
      
      if (result && result.data) {
        setProducts(result.data)
      } else {
        setProducts(Array.isArray(result) ? result : [])
      }
    } catch (err) { console.error('Lỗi tải sản phẩm:', err) }
    finally { setLoadingProducts(false) }
  }

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_ORDERS}/stats`, { headers: authHeaders })
      setStats(await res.json())
    } catch (err) { console.error('Lỗi tải thống kê:', err) }
    finally { setLoadingStats(false) }
  }

  const fetchOrders = async () => {
    try {
      const res = await fetch(`${API_ORDERS}/all`, { headers: authHeaders })
      setOrders(await res.json())
    } catch (err) { console.error('Lỗi tải đơn hàng:', err) }
    finally { setLoadingOrders(false) }
  }

  const fetchRefunds = async () => {
    try {
      const res = await fetch(`${API_ORDERS}/refunds`, { headers: authHeaders })
      setRefunds(await res.json())
    } catch (err) { console.error('Lỗi tải yêu cầu hoàn tiền:', err) }
    finally { setLoadingRefunds(false) }
  }

  const fetchVouchers = async () => {
    try {
      const res = await fetch(API_VOUCHERS, { headers: authHeaders })
      setVouchers(await res.json())
    } catch (err) { console.error('Lỗi tải voucher:', err) }
    finally { setLoadingVouchers(false) }
  }

  useEffect(() => {
    fetchProducts()
    fetchStats()
    fetchOrders()
    fetchRefunds()
    fetchVouchers()
  }, [])

  // Lọc + sắp xếp + phân trang danh sách sản phẩm (client-side)
  
  const filteredProducts = useMemo(() => {
    let list = [...products]
    
    // 1. Lọc theo danh mục
    if (productFilter !== 'all') {
      list = list.filter((p) => p.category === productFilter)
    }

    // 2. Lọc theo tên sản phẩm (Tìm kiếm tương đối, không phân biệt hoa thường)
    if (productSearch.trim() !== '') {
      const lowerSearch = productSearch.toLowerCase()
      list = list.filter(p => p.name.toLowerCase().includes(lowerSearch))
    }

    // 3. Lọc theo khoảng thời gian tạo
    if (productStartDate && productEndDate) {
      const start = new Date(productStartDate).setHours(0, 0, 0, 0)
      const end = new Date(productEndDate).setHours(23, 59, 59, 999)
      list = list.filter(p => {
        const time = new Date(p.created_at || 0).getTime()
        return time >= start && time <= end
      })
    }

    // 4. Sắp xếp
    list.sort((a, b) => {
      const ta = new Date(a.created_at || 0).getTime()
      const tb = new Date(b.created_at || 0).getTime()
      return productSort === 'newest' ? tb - ta : ta - tb
    })
    
    return list
  }, [products, productFilter, productSort, productSearch, productStartDate, productEndDate])
  // Reset về trang 1 + bỏ chọn mỗi khi filter / sort đổi
  useEffect(() => { setProductPage(1); setSelectedIds(new Set()) }, [productFilter, productSort, productSearch, productStartDate, productEndDate])
      // Logic lọc danh sách đơn hàng để tính doanh thu chi tiết
const filteredRevenueOrders = useMemo(() => {
  // Thường doanh thu sẽ tính trên các đơn hàng đã 'Completed' (Hoàn thành)
  
  let list = orders.filter(o => o.status === 'Completed')

  if (revenueFilter === 'q1') {
    list = list.filter(o => {
      const month = new Date(o.created_at).getMonth() + 1
      return month >= 1 && month <= 3
    })
  } else if (revenueFilter === 'q2') {
    list = list.filter(o => {
      const month = new Date(o.created_at).getMonth() + 1
      return month >= 4 && month <= 6
    })
  } else if (revenueFilter === 'q3') {
    list = list.filter(o => {
      const month = new Date(o.created_at).getMonth() + 1
      return month >= 7 && month <= 9
    })
  } else if (revenueFilter === 'custom' && revenueStartDate && revenueEndDate) {
    const start = new Date(revenueStartDate).setHours(0, 0, 0, 0)
    const end = new Date(revenueEndDate).setHours(23, 59, 59, 999)
    list = list.filter(o => {
      const time = new Date(o.created_at).getTime()
      return time >= start && time <= end
    })
  }
  return list
}, [orders, revenueFilter, revenueStartDate, revenueEndDate])

// Tự động tính tổng tiền của các đơn sau khi đã lọc
const totalFilteredRevenue = useMemo(() => {
  return filteredRevenueOrders.reduce((sum, o) => sum + (o.total_amount || 0), 0)
}, [filteredRevenueOrders])
  const totalProductPages = Math.max(1, Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE))
  const paginatedProducts = filteredProducts.slice(
    (productPage - 1) * PRODUCTS_PER_PAGE,
    productPage * PRODUCTS_PER_PAGE,
  )

  // Reset về trang 1 + bỏ chọn mỗi khi filter / sort đổi
  useEffect(() => { setProductPage(1); setSelectedIds(new Set()) }, [productFilter, productSort])
  useEffect(() => {
    if (productPage > totalProductPages) setProductPage(totalProductPages)
  }, [totalProductPages, productPage])
  // ── Lọc + sắp xếp + phân trang đơn hàng (client-side) ──
  const filteredOrders = useMemo(() => {
    let list = [...orders]
    if (orderPeriod !== 'all') {
      const cutoff = Date.now() - ORDER_PERIOD_DAYS[orderPeriod] * 86400000
      list = list.filter((o) => new Date(o.created_at || 0).getTime() >= cutoff)
    }
    list.sort((a, b) => {
      const ta = new Date(a.created_at || 0).getTime()
      const tb = new Date(b.created_at || 0).getTime()
      return orderSort === 'newest' ? tb - ta : ta - tb
    })
    return list
  }, [orders, orderPeriod, orderSort])

  const totalOrderPages = Math.max(1, Math.ceil(filteredOrders.length / ORDERS_PER_PAGE))
  const paginatedOrders = filteredOrders.slice(
    (orderPage - 1) * ORDERS_PER_PAGE,
    orderPage * ORDERS_PER_PAGE,
  )

  useEffect(() => { setOrderPage(1) }, [orderPeriod, orderSort])
  useEffect(() => {
    if (orderPage > totalOrderPages) setOrderPage(totalOrderPages)
  }, [totalOrderPages, orderPage])

  // ── Product handlers ──
  const openAdd = () => { setEditId(null); setForm(emptyForm); setShowForm(true) }

  const openEdit = (p) => {
    setEditId(p.id)
    const safeParse = (s) => { try { return JSON.parse(s || '[]') } catch { return [] } }
    setForm({
      name: p.name,
      price: String(p.price),
      description: p.description || '',
      images: [],   // file mới upload — bỏ trống để giữ ảnh hiện tại
      stock: String(p.stock ?? 0),
      category: p.category || 'nam',
      subcategory: p.subcategory || '',
      sizes:  safeParse(p.sizes),
      colors: safeParse(p.colors),
      discount_percent: String(p.discount_percent ?? 0),
      discount_quantity: String(p.discount_quantity ?? ''), 
    })
    setShowForm(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const fd = new FormData()
    fd.append('name', form.name)
    fd.append('price', form.price)
    fd.append('description', form.description)
    fd.append('stock', form.stock || '0')
    fd.append('category', form.category)
    fd.append('subcategory', form.subcategory)
    fd.append('sizes',  JSON.stringify(form.sizes  || []))
    fd.append('colors', JSON.stringify(form.colors || []))
    fd.append('discount_percent', String(parseInt(form.discount_percent) || 0))
    // Append nhiều file ảnh cùng key 'images' để Multer nhận thành req.files (array)
    ;(form.images || []).forEach((f) => fd.append('images', f))

    try {
      if (editId) {
        await fetch(`${API_PRODUCTS}/${editId}`, { method: 'PUT', headers: authHeaders, body: fd })
      } else {
        await fetch(API_PRODUCTS, { method: 'POST', headers: authHeaders, body: fd })
      }
      setShowForm(false); setForm(emptyForm); setEditId(null)
      fetchProducts(); fetchStats()
    } catch (err) { console.error('Lỗi lưu sản phẩm:', err) }
  }

  // Toggle 1 size/color trong mảng (helper cho checkbox group)
  const toggle = (key, value) => {
    setForm((f) => {
      const list = f[key] || []
      return { ...f, [key]: list.includes(value) ? list.filter((v) => v !== value) : [...list, value] }
    })
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa sản phẩm này?')) return
    try { await fetch(`${API_PRODUCTS}/${id}`, { method: 'DELETE', headers: authHeaders }); fetchProducts(); fetchStats() }
    catch (err) { console.error('Lỗi xóa sản phẩm:', err) }
  }

  // ── Bulk actions ──
  const toggleSelectOne = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }
  const toggleSelectAllOnPage = () => {
    setSelectedIds((prev) => {
      const pageIds = paginatedProducts.map((p) => p.id)
      const allSelected = pageIds.every((id) => prev.has(id))
      const next = new Set(prev)
      if (allSelected) pageIds.forEach((id) => next.delete(id))
      else pageIds.forEach((id) => next.add(id))
      return next
    })
  }
  const clearSelection = () => setSelectedIds(new Set())

  const handleBulkDiscount = async () => {
    const ids = Array.from(selectedIds)
    if (ids.length === 0) return
    const pct = parseInt(bulkDiscount)
    if (Number.isNaN(pct) || pct < 0 || pct > 100) {
      window.alert('Vui lòng nhập % giảm giá hợp lệ (0-100)')
      return
    }
      const qty = parseInt(bulkQuantity) || 0;
   try {
      const res = await fetch(`${API_PRODUCTS}/bulk-discount`, {
        method: 'PUT',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        
        // BỔ SUNG discount_quantity VÀO CHUỖI JSON GỬI ĐI
        body: JSON.stringify({ 
          ids, 
          discount_percent: pct, 
          discount_quantity: qty 
        }),
      })
      
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        window.alert(data.message || `Lỗi ${res.status}`)
        return
      }
      window.alert(data.message || 'Đã áp dụng giảm giá')
      clearSelection()
      setBulkDiscount('')
      setBulkQuantity('')
      fetchProducts()
    } catch (err) {
      window.alert('Không thể kết nối tới máy chủ')
    }
  }

  const handleBulkDelete = async () => {
    const ids = Array.from(selectedIds)
    if (ids.length === 0) return
    if (!window.confirm(`Xóa ${ids.length} sản phẩm đã chọn? Thao tác này không thể hoàn tác.`)) return
    try {
      const res = await fetch(`${API_PRODUCTS}/bulk-delete`, {
        method: 'POST',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        window.alert(data.message || `Lỗi ${res.status}`)
        return
      }
      window.alert(data.message || 'Đã xóa các sản phẩm đã chọn')
      clearSelection()
      fetchProducts()
      fetchStats()
    } catch (err) {
      window.alert('Không thể kết nối tới máy chủ')
    }
  }

  // ── Order handlers ──
  const handleUpdateStatus = async (id) => {
    try {
      await fetch(`${API_ORDERS}/${id}/status`, {
        method: 'PUT',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Completed' }),
      })
      fetchOrders(); fetchStats()
    } catch (err) { console.error('Lỗi cập nhật trạng thái:', err) }
  }

  const callOrderAction = async (path, errorLabel) => {
    try {
      const res = await fetch(`${API_ORDERS}${path}`, {
        method: 'PUT',
        headers: authHeaders,
      })
      if (!res.ok) {
        const { message } = await res.json().catch(() => ({}))
        window.alert(message || errorLabel)
        return false
      }
      return true
    } catch (err) {
      console.error(errorLabel, err)
      return false
    }
  }

  const handleApproveOrder = async (id) => {
    const ok = await callOrderAction(`/${id}/approve`, 'Lỗi duyệt đơn')
    if (ok) { fetchOrders(); fetchStats() }
  }

  const handleCancelOrder = async (id) => {
    if (!window.confirm(`Hủy đơn #${id}? Số lượng sản phẩm sẽ được hoàn lại kho.`)) return
    const ok = await callOrderAction(`/${id}/cancel`, 'Lỗi hủy đơn')
    if (ok) { fetchOrders(); fetchStats(); fetchProducts() }
  }

  // ── Refund handlers ──
  const handleApproveRefund = async (id) => {
    if (!window.confirm(`Duyệt hoàn tiền cho đơn #${id}? Sản phẩm sẽ được nhập kho lại.`)) return
    const ok = await callOrderAction(`/${id}/refund/approve`, 'Lỗi duyệt hoàn tiền')
    if (ok) { fetchRefunds(); fetchOrders(); fetchStats(); fetchProducts() }
  }

  const handleRejectRefund = async (id) => {
    if (!window.confirm(`Từ chối yêu cầu hoàn tiền cho đơn #${id}?`)) return
    const ok = await callOrderAction(`/${id}/refund/reject`, 'Lỗi từ chối hoàn tiền')
    if (ok) { fetchRefunds(); fetchOrders() }
  }

  // ── Voucher handlers ──
  const openVoucherForm = () => { setVoucherForm(emptyVoucherForm); setVoucherError(''); setShowVoucherForm(true) }

  const handleSubmitVoucher = async (e) => {
    e.preventDefault()
    setVoucherError('')
    const payload = {
      code: voucherForm.code.trim().toUpperCase(),
      description: voucherForm.description,
      discount_type: voucherForm.discount_type,
      discount_value: parseInt(voucherForm.discount_value) || 0,
      min_order: parseInt(voucherForm.min_order) || 0,
      max_discount: voucherForm.max_discount ? parseInt(voucherForm.max_discount) : null,
      max_uses:     voucherForm.max_uses     ? parseInt(voucherForm.max_uses)     : null,
      expires_at:   voucherForm.expires_at || null,
      is_one_time: voucherForm.is_one_time ? 1 : 0, // Convert boolean to 1/0 nếu cần thiết
      is_public: true,
    }
    try {
      const res = await fetch(API_VOUCHERS, {
        method: 'POST',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setVoucherError(data.message || `Lỗi ${res.status}`)
        return
      }
      setShowVoucherForm(false)
      fetchVouchers()
    } catch (err) {
      setVoucherError('Không thể kết nối tới máy chủ.')
    }
  }

  const handleDeleteVoucher = async (id) => {
    if (!window.confirm('Xóa voucher này? Tất cả người dùng đã thu thập sẽ mất voucher.')) return
    try {
      await fetch(`${API_VOUCHERS}/${id}`, { method: 'DELETE', headers: authHeaders })
      fetchVouchers()
    } catch (err) { console.error('Lỗi xóa voucher:', err) }
  }

  // ── Stat Cards ──
  const statCards = [
    { label: 'Tổng doanh thu', value: formatVND(stats.total_revenue), icon: DollarSign, color: 'bg-emerald-500', bgLight: 'bg-emerald-50' },
    { label: 'Số lượng đơn hàng', value: stats.total_orders, icon: ShoppingCart, color: 'bg-blue-500', bgLight: 'bg-blue-50' },
    { label: 'Tổng hàng tồn kho', value: stats.total_stock.toLocaleString('vi-VN'), icon: Archive, color: 'bg-amber-500', bgLight: 'bg-amber-50' },
  ]

  return (
    <main className="w-full px-6 lg:px-10 py-8">
      {/* Page title — logo HIHI bên trái, tiêu đề căn giữa */}
      <div className="relative flex items-center justify-center mb-8">
        <Link
          to="/"
          className="absolute left-0 text-2xl font-black tracking-tight text-black select-none hover:opacity-70 transition-opacity"
          title="Về trang chủ"
        >
          HIHI
        </Link>
        <h1 className="text-6xl font-bold text-center">Admin Dashboard</h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg mb-8 w-fit">
        {tabs.map((t) => {
          const Icon = t.icon
          const active = activeTab === t.key
          return (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                active ? 'bg-white text-black shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon className="w-4 h-4" /> {t.label}
            </button>
          )
        })}
      </div>

      {/* ════════ TAB: THỐNG KÊ ════════ */}
      {activeTab === 'stats' && (
        <div>
          {loadingStats ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1,2,3].map(i => <div key={i} className="h-32 bg-gray-100 rounded-xl animate-pulse" />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {statCards.map((c) => {
  const Icon = c.icon
  return (
    <div key={c.label} className="bg-white border border-gray-200 rounded-xl p-6 flex items-center gap-5 hover:shadow-md transition-shadow">
      <div className={`${c.bgLight} p-4 rounded-xl`}>
        <Icon className={`w-7 h-7 text-white ${c.color} rounded-lg p-1`} />
      </div>
      <div className="flex-1">
        <p className="text-sm text-gray-500 mb-1">{c.label}</p>
        <p className="text-2xl font-bold text-gray-900">{c.value}</p>
        
        {/* THÊM DÒNG NÀY: Chỉ hiển thị nút xem chi tiết ở ô Tổng doanh thu */}
        {c.label === 'Tổng doanh thu' && (
          <button
            onClick={() => setActiveTab('revenue_detail')}
            className="text-xs text-blue-600 hover:text-blue-800 underline mt-2 block font-medium transition-colors"
          >
            Xem doanh thu chi tiết →
          </button>
        )}
      </div>
    </div>
  )
})}
            </div>
          )}

          {/* Quick summary */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Đơn hàng gần đây</h3>
              {orders.length === 0 ? (
                <p className="text-gray-400 text-sm">Chưa có đơn hàng nào</p>
              ) : (
                <div className="space-y-3">
                  {orders.slice(0, 5).map((o) => (
                    <div key={o.id} className="flex items-center justify-between text-sm">
                      <div>
                        <span className="font-medium text-gray-900">#{o.id}</span>
                        <span className="text-gray-500 ml-2">{o.user_name}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-medium">{formatVND(o.total_amount)}</span>
                        <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${
                          o.status === 'Completed' ? 'bg-green-50 text-green-700' : 'bg-yellow-50 text-yellow-700'
                        }`}>
                          {o.status === 'Completed' ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                          {o.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Sản phẩm sắp hết hàng</h3>
              {(() => {
                const low = products.filter(p => (p.stock ?? 0) <= 5)
                if (low.length === 0) return <p className="text-gray-400 text-sm">Tất cả sản phẩm đều còn hàng</p>
                return (
                  <div className="space-y-3">
                    {low.slice(0, 5).map(p => (
                      <div key={p.id} className="flex items-center justify-between text-sm">
                        <span className="font-medium text-gray-900">{p.name}</span>
                        <span className="bg-red-50 text-red-600 px-2 py-0.5 rounded text-xs font-medium">
                          Còn {p.stock ?? 0}
                        </span>
                      </div>
                    ))}
                  </div>
                )
              })()}
            </div>
          </div>
        </div>
      )}

      {/* ════════ TAB: QUẢN LÝ SẢN PHẨM ════════ */}
      {activeTab === 'products' && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <span className="text-gray-500 text-sm">
              {filteredProducts.length} / {products.length} sản phẩm
            </span>
            <button onClick={openAdd} className="flex items-center gap-2 bg-black text-white px-5 py-2.5 rounded-md hover:bg-gray-800 transition-colors font-medium">
              <Plus className="w-5 h-5" /> THÊM SẢN PHẨM MỚI
            </button>
          </div>

          {/* Filter bar */}
          {/* Filter bar - Đã nâng cấp UI */}
          <div className="flex flex-wrap items-center gap-4 mb-5 bg-gray-50 p-4 rounded-xl border border-gray-200 shadow-sm">
            
            {/* Ô tìm kiếm theo tên */}
            <div className="flex-1 min-w-[250px]">
              <input
                type="text"
                placeholder="Tìm kiếm theo tên sản phẩm..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="w-full text-sm border border-gray-200 rounded-md px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-black"
              />
            </div>

            {/* Các bộ lọc Dropdown và Lịch */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Danh mục:</label>
                <select
                  value={productFilter}
                  onChange={(e) => setProductFilter(e.target.value)}
                  className="text-sm border border-gray-200 rounded-md px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-black/10 cursor-pointer"
                >
                  <option value="all">Tất cả</option>
                  {CATEGORY_OPTIONS.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Thời gian:</label>
                <input
                  type="date"
                  value={productStartDate}
                  onChange={(e) => setProductStartDate(e.target.value)}
                  className="text-sm border border-gray-200 rounded-md px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-black/10"
                />
                <span className="text-gray-400 text-sm">-</span>
                <input
                  type="date"
                  value={productEndDate}
                  onChange={(e) => setProductEndDate(e.target.value)}
                  className="text-sm border border-gray-200 rounded-md px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-black/10"
                />
              </div>

              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Sắp xếp:</label>
                <select
                  value={productSort}
                  onChange={(e) => setProductSort(e.target.value)}
                  className="text-sm border border-gray-200 rounded-md px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-black/10 cursor-pointer"
                >
                  <option value="newest">Mới nhất</option>
                  <option value="oldest">Cũ nhất</option>
                </select>
              </div>
            </div>

            {/* Nút Đặt lại bộ lọc */}
            {(productFilter !== 'all' || productSort !== 'newest' || productSearch !== '' || productStartDate !== '' || productEndDate !== '') && (
              <button
                onClick={() => { 
                  setProductFilter('all'); 
                  setProductSort('newest');
                  setProductSearch('');
                  setProductStartDate('');
                  setProductEndDate('');
                }}
                className="text-xs text-red-500 hover:text-red-700 font-medium underline underline-offset-2 ml-auto"
              >
                Đặt lại bộ lọc
              </button>
            )}
          </div>

          {/* Bulk action bar — chỉ hiện khi có sản phẩm được chọn */}
          {selectedIds.size > 0 && (
            <div className="flex flex-wrap items-center gap-4 mb-4 bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 shadow-sm">
              <span className="text-sm font-semibold text-blue-900 bg-blue-100 px-3 py-1 rounded-full">
                Đã chọn {selectedIds.size} sản phẩm
              </span>
              
              <div className="flex items-center gap-3 ml-auto flex-wrap">
                <div className="flex items-center gap-2 bg-white px-2 py-1.5 rounded-md border border-gray-200">
                  {/* Ô nhập % Giảm giá */}
                  <div className="flex items-center gap-1 border-r border-gray-200 pr-2">
                    <span className="text-xs text-gray-500 font-medium">Giảm</span>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={bulkDiscount}
                      onChange={(e) => setBulkDiscount(e.target.value)}
                      placeholder="%"
                      className="w-14 text-sm font-medium text-center border-none outline-none focus:ring-0 text-red-600 placeholder-gray-300"
                    />
                  </div>

                  {/* Ô nhập Số lượng giảm giá (MỚI) */}
                  <div className="flex items-center gap-1 pl-1">
                    <span className="text-xs text-gray-500 font-medium">SL:</span>
                    <input
                      type="number"
                      min="0"
                      value={bulkQuantity}
                      onChange={(e) => setBulkQuantity(e.target.value)}
                      placeholder="Vô hạn"
                      className="w-16 text-sm font-medium text-center border-none outline-none focus:ring-0 text-black placeholder-gray-300"
                    />
                  </div>
                </div>

                <button
                  onClick={handleBulkDiscount}
                  disabled={bulkDiscount === ''}
                  className="text-sm font-semibold bg-blue-600 text-white px-4 py-1.5 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                >
                  Áp dụng giảm giá
                </button>
                
                <button
                  onClick={handleBulkDelete}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold bg-red-500 text-white px-4 py-1.5 rounded-md hover:bg-red-600 transition-colors shadow-sm"
                >
                  <Trash2 className="w-4 h-4" /> Xóa {selectedIds.size}
                </button>
                
                <button
                  onClick={() => { clearSelection(); setBulkQuantity(''); }}
                  className="text-sm font-medium text-gray-500 hover:text-black underline underline-offset-4 ml-1"
                >
                  Bỏ chọn
                </button>
              </div>
            </div>
          )}

          {loadingProducts ? (
            <div className="text-center py-20 text-gray-400">Đang tải...</div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 text-gray-400">Chưa có sản phẩm nào</div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-20 text-gray-400">Không có sản phẩm nào khớp với bộ lọc</div>
          ) : (
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 w-10">
                      <input
                        type="checkbox"
                        checked={paginatedProducts.length > 0 && paginatedProducts.every((p) => selectedIds.has(p.id))}
                        onChange={toggleSelectAllOnPage}
                        className="accent-black w-4 h-4 cursor-pointer"
                        aria-label="Chọn tất cả trong trang này"
                      />
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Ảnh</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Tên sản phẩm</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Giá</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Tồn kho</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Ngày thêm</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginatedProducts.map((p) => (
                    <tr key={p.id} className={`hover:bg-gray-50 transition-colors ${selectedIds.has(p.id) ? 'bg-blue-50/50' : ''}`}>
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.has(p.id)}
                          onChange={() => toggleSelectOne(p.id)}
                          className="accent-black w-4 h-4 cursor-pointer"
                          aria-label={`Chọn sản phẩm ${p.name}`}
                        />
                      </td>
                      <td className="px-4 py-3">
                        {p.image_url ? (
                          <img src={p.image_url} alt={p.name} className="w-14 h-14 object-cover rounded-md" />
                        ) : (
                          <div className="w-14 h-14 bg-gray-100 rounded-md flex items-center justify-center text-gray-400 text-xs">N/A</div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900">{p.name}</p>
                        {p.description && <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">{p.description}</p>}
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-900">
                        {p.discount_percent > 0 ? (
                          <div className="flex items-center gap-2">
                            <span>{formatVND(Math.round(p.price * (100 - p.discount_percent) / 100))}</span>
                            <span className="text-xs text-gray-400 line-through">{formatVND(p.price)}</span>
                            <span className="text-[10px] font-bold bg-red-50 text-red-600 px-1.5 py-0.5 rounded">-{p.discount_percent}%</span>
                          </div>
                        ) : (
                          formatVND(p.price)
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-block px-2 py-0.5 rounded text-sm font-medium ${(p.stock ?? 0) > 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
                          {p.stock ?? 0}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500 whitespace-nowrap">
                        {p.created_at ? formatDate(p.created_at) : '—'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button onClick={() => openEdit(p)} className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 mr-4">
                          <Pencil className="w-4 h-4" /> Sửa
                        </button>
                        <button onClick={() => handleDelete(p.id)} className="inline-flex items-center gap-1 text-sm text-red-500 hover:text-red-700">
                          <Trash2 className="w-4 h-4" /> Xóa
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <Pagination
                page={productPage}
                totalPages={totalProductPages}
                onChange={setProductPage}
                info={`Trang ${productPage} / ${totalProductPages} · Hiển thị ${filteredProducts.length} / ${filteredProducts.length} sản phẩm`}
              />
            </div>
          )}
        </div>
      )}

      {/* ════════ TAB: QUẢN LÝ VOUCHER ════════ */}
      {activeTab === 'vouchers' && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <span className="text-gray-500 text-sm">{vouchers.length} voucher</span>
            <button onClick={openVoucherForm} className="flex items-center gap-2 bg-black text-white px-5 py-2.5 rounded-md hover:bg-gray-800 transition-colors font-medium">
              <Plus className="w-5 h-5" /> TẠO VOUCHER MỚI
            </button>
          </div>

          {loadingVouchers ? (
            <div className="text-center py-20 text-gray-400">Đang tải...</div>
          ) : vouchers.length === 0 ? (
            <div className="text-center py-20 text-gray-400">Chưa có voucher nào</div>
          ) : (
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Mã</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Mô tả</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Giảm</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Đơn tối thiểu</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Lượt dùng</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Hạn</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Loại</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {vouchers.map((v) => (
                    <tr key={v.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-gray-900">{v.code}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 max-w-xs">
                        <p className="line-clamp-1">{v.description || <span className="text-gray-400 italic">—</span>}</p>
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-red-600">
                        {v.discount_type === 'percent'
                          ? `-${v.discount_value}%`
                          : `-${formatVND(v.discount_value)}`}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {v.min_order > 0 ? formatVND(v.min_order) : '—'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {v.used_count}{v.max_uses ? ` / ${v.max_uses}` : ''}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {v.expires_at ? formatDate(v.expires_at) : 'Không'}
                      </td>
                      <td className="px-4 py-3">
                        {v.is_public ? (
                          <span className="bg-green-50 text-green-700 px-2 py-0.5 rounded text-xs font-medium">Công khai</span>
                        ) : (
                          <span className="bg-purple-50 text-purple-700 px-2 py-0.5 rounded text-xs font-medium">Cá nhân</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button onClick={() => handleDeleteVoucher(v.id)} className="inline-flex items-center gap-1 text-sm text-red-500 hover:text-red-700">
                          <Trash2 className="w-4 h-4" /> Xóa
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ════════ TAB: LỊCH SỬ ĐƠN HÀNG ════════ */}
      {activeTab === 'orders' && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <span className="text-gray-500 text-sm">
              {filteredOrders.length} / {orders.length} đơn
            </span>
          </div>

          {/* Filter bar */}
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Sắp xếp:</label>
              <select
                value={orderSort}
                onChange={(e) => setOrderSort(e.target.value)}
                className="text-sm border border-gray-200 rounded-md px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-black"
              >
                <option value="newest">Mới nhất</option>
                <option value="oldest">Cũ nhất</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Khoảng thời gian:</label>
              <select
                value={orderPeriod}
                onChange={(e) => setOrderPeriod(e.target.value)}
                className="text-sm border border-gray-200 rounded-md px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-black"
              >
                {ORDER_PERIOD_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            {(orderPeriod !== 'all' || orderSort !== 'newest') && (
              <button
                onClick={() => { setOrderPeriod('all'); setOrderSort('newest') }}
                className="text-xs text-gray-500 hover:text-black underline underline-offset-2"
              >
                Đặt lại bộ lọc
              </button>
            )}
          </div>

          {loadingOrders ? (
            <div className="text-center py-20 text-gray-400">Đang tải...</div>
          ) : orders.length === 0 ? (
            <div className="text-center py-20 text-gray-400">Chưa có đơn hàng nào</div>
          ) : filteredOrders.length === 0 ? (
            <div className="text-center py-20 text-gray-400">Không có đơn hàng nào trong khoảng thời gian đã chọn</div>
          ) : (
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Mã đơn</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Khách hàng</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Ngày đặt</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Tổng tiền</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Trạng thái</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginatedOrders.map((o) => {
                    const statusInfo = STATUS_LABELS[o.status] || { label: o.status, class: 'bg-gray-100 text-gray-600' }
                    return (
                      <tr key={o.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 font-medium text-gray-900">#{o.id}</td>
                        <td className="px-4 py-3 text-gray-700">{o.user_name}</td>
                        <td className="px-4 py-3 text-gray-500 text-sm">{formatDate(o.created_at)}</td>
                        <td className="px-4 py-3 font-medium text-gray-900">{formatVND(o.total_amount)}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium ${statusInfo.class}`}>
                            {statusInfo.label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          {o.status === 'Awaiting_Payment' && (
                            <button
                              onClick={() => handleCancelOrder(o.id)}
                              className="inline-flex items-center gap-1 text-sm text-red-500 hover:text-red-700 font-medium"
                            >
                              <XCircle className="w-4 h-4" /> Hủy
                            </button>
                          )}
                          {o.status === 'Pending' && (
                            <>
                              <button
                                onClick={() => handleApproveOrder(o.id)}
                                className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 font-medium mr-3"
                              >
                                <Check className="w-4 h-4" /> Duyệt
                              </button>
                              <button
                                onClick={() => handleCancelOrder(o.id)}
                                className="inline-flex items-center gap-1 text-sm text-red-500 hover:text-red-700 font-medium"
                              >
                                <XCircle className="w-4 h-4" /> Hủy
                              </button>
                            </>
                          )}
                          {o.status === 'Confirmed' && (
                            <>
                              <button
                                onClick={() => handleUpdateStatus(o.id)}
                                className="text-sm text-emerald-600 hover:text-emerald-800 font-medium mr-3"
                              >
                                Hoàn thành
                              </button>
                              <button
                                onClick={() => handleCancelOrder(o.id)}
                                className="inline-flex items-center gap-1 text-sm text-red-500 hover:text-red-700 font-medium"
                              >
                                <XCircle className="w-4 h-4" /> Hủy
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>

              <Pagination
                page={orderPage}
                totalPages={totalOrderPages}
                onChange={setOrderPage}
                info={`Trang ${orderPage} / ${totalOrderPages} · Hiển thị ${paginatedOrders.length} / ${filteredOrders.length} đơn`}
              />
            </div>
          )}
        </div>
      )}

      {/* ════════ TAB: YÊU CẦU HOÀN TIỀN ════════ */}
      {activeTab === 'refunds' && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <span className="text-gray-500 text-sm">{refunds.length} yêu cầu đang chờ xử lý</span>
            <button
              onClick={fetchRefunds}
              className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-black"
            >
              <RefreshCcw className="w-4 h-4" /> Làm mới
            </button>
          </div>

          {loadingRefunds ? (
            <div className="text-center py-20 text-gray-400">Đang tải...</div>
          ) : refunds.length === 0 ? (
            <div className="text-center py-20 text-gray-400">Không có yêu cầu hoàn tiền nào</div>
          ) : (
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Mã đơn</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Khách hàng</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Ngày đặt</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Tổng tiền</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Lý do</th>
                    <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {refunds.map((r) => (
                    <tr key={r.id} className="hover:bg-gray-50 transition-colors align-top">
                      <td className="px-4 py-3 font-medium text-gray-900">#{r.id}</td>
                      <td className="px-4 py-3 text-gray-700">{r.user_name}</td>
                      <td className="px-4 py-3 text-gray-500 text-sm">{formatDate(r.created_at)}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">{formatVND(r.total_amount)}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 max-w-xs">
                        {r.refund_reason || <span className="text-gray-400 italic">—</span>}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          onClick={() => handleApproveRefund(r.id)}
                          className="inline-flex items-center gap-1 text-sm text-emerald-600 hover:text-emerald-800 font-medium mr-3"
                        >
                          <Check className="w-4 h-4" /> Duyệt hoàn tiền
                        </button>
                        <button
                          onClick={() => handleRejectRefund(r.id)}
                          className="inline-flex items-center gap-1 text-sm text-red-500 hover:text-red-700 font-medium"
                        >
                          <XCircle className="w-4 h-4" /> Từ chối
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
          {/* ════════ TAB: DOANH THU CHI TIẾT (MỚI THÊM) ════════ */}
{activeTab === 'revenue_detail' && (
  <div>
    {/* Tiêu đề & Nút quay lại */}
    <div className="flex items-center gap-4 mb-6">
      <button 
        onClick={() => setActiveTab('stats')}
        className="text-sm font-medium text-gray-600 hover:text-black flex items-center gap-1 border border-gray-200 px-3 py-1.5 rounded-md bg-white shadow-sm transition-colors"
      >
        <ChevronLeft className="w-4 h-4" /> Quay lại Thống kê
      </button>
      <h2 className="text-xl font-bold text-gray-900">Chi tiết doanh thu cửa hàng</h2>
    </div>

    {/* Thanh bộ lọc doanh thu */}
    <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6 flex flex-wrap items-center gap-4 shadow-sm">
      <div className="flex items-center gap-2">
        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Lọc theo:</label>
        <select
          value={revenueFilter}
          onChange={(e) => setRevenueFilter(e.target.value)}
          className="text-sm border border-gray-200 rounded-md px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-black cursor-pointer"
        >
          <option value="all">Tất cả thời gian</option>
          <option value="q1">Quý 1 (Tháng 1 - Tháng 3)</option>
          <option value="q2">Quý 2 (Tháng 4 - Tháng 6)</option>
          <option value="q3">Quý 3 (Tháng 7 - Tháng 9)</option>
          <option value="custom">Khoảng thời gian tự chọn</option>
        </select>
      </div>

      {/* Form lịch chọn ngày - Chỉ xuất hiện khi chọn chế độ lọc khoảng thời gian */}
      {revenueFilter === 'custom' && (
        <div className="flex items-center gap-2 transition-all">
          <input
            type="date"
            value={revenueStartDate}
            onChange={(e) => setRevenueStartDate(e.target.value)}
            className="text-sm border border-gray-200 rounded-md px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-black/10"
          />
          <span className="text-gray-400 text-sm">đến</span>
          <input
            type="date"
            value={revenueEndDate}
            onChange={(e) => setRevenueEndDate(e.target.value)}
            className="text-sm border border-gray-200 rounded-md px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-black/10"
          />
        </div>
      )}
        {(revenueFilter !== 'all' || revenueStartDate !== '' || revenueEndDate !== '') && (
        <button
          onClick={() => { 
            setRevenueFilter('all'); 
            setRevenueStartDate(''); 
            setRevenueEndDate(''); 
          }}
          className="text-xs text-gray-500 hover:text-black underline underline-offset-2 ml-2"
        >
          Đặt lại bộ lọc
        </button>
      )}
      {/* Hiển thị tổng số tiền tương ứng với bộ lọc đang chọn */}
      <div className="ml-auto bg-emerald-50 border border-emerald-100 px-4 py-1.5 rounded-lg text-right">
        <span className="text-[10px] font-bold text-emerald-700 block uppercase tracking-wider"> Tổng doanh thu</span>
        <span className="text-lg font-black text-emerald-900">{formatVND(totalFilteredRevenue)}</span>
      </div>
    </div>

    {/* Bảng danh bạ chi tiết đơn hàng */}
    {filteredRevenueOrders.length === 0 ? (
      <div className="text-center py-20 text-gray-400 bg-white rounded-xl border border-gray-200">
        Không có dữ liệu hóa đơn nào khớp với bộ lọc đã chọn.
      </div>
    ) : (
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Mã đơn hàng</th>
              <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Tên khách hàng</th>
              <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Ngày đặt hàng</th>
              <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Giá trị đơn hàng</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredRevenueOrders.map((o) => (
              <tr key={o.id} className="hover:bg-gray-50/80 transition-colors">
                <td className="px-6 py-4 font-mono font-bold text-gray-900 text-sm">#{o.id}</td>
                <td className="px-6 py-4 text-gray-700 font-medium">{o.user_name}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{formatDate(o.created_at)}</td>
                <td className="px-6 py-4 text-right font-bold text-gray-950 text-base">{formatVND(o.total_amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </div>
)}
      {/* ════════ MODAL FORM SẢN PHẨM ════════ */}
      {showForm && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
    {/* Tăng chiều rộng form lên max-w-3xl để chứa đủ 4 cột */}
    <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl flex flex-col max-h-[90vh]">
      
      {/* HEADER: Cố định trên cùng */}
      <div className="flex items-center justify-between p-6 border-b border-gray-100 shrink-0">
        <h2 className="text-lg font-bold">{editId ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}</h2>
        <button type="button" onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* FORM BAO BỌC THÂN VÀ NÚT */}
      {/* flex-1 min-h-0 giúp phần thân tự tạo thanh cuộn nếu quá dài */}
      <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
        
        {/* BODY: Vùng nhập liệu (Có thanh cuộn) */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1 style-scrollbar">
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tên sản phẩm *</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black/20" />
          </div>

          {/* HÀNG 4 CỘT: Giá, Tồn kho, % Giảm, SL Giảm */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Giá (VNĐ) *</label>
              <input required type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black/20" />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tồn kho</label>
              <input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black/20" />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Giảm giá (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={form.discount_percent}
                onChange={(e) => setForm({ ...form, discount_percent: e.target.value })}
                placeholder="0"
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500/20 text-red-600 font-medium"
              />
            </div>
            
            {/* THÊM MỚI: Ô Nhập Số lượng giảm giá */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">SL giảm giá</label>
              <input
                type="number"
                min="0"
                value={form.discount_quantity}
                onChange={(e) => setForm({ ...form, discount_quantity: e.target.value })}
                placeholder="Vô hạn"
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black/20"
              />
            </div>
          </div>

          {/* Hiển thị giá sau giảm (Nếu có) */}
          {parseInt(form.discount_percent) > 0 && form.price && (
            <p className="text-sm text-red-500 font-medium">
              Giá sau giảm: {formatVND(Math.round(parseFloat(form.price) * (100 - parseInt(form.discount_percent)) / 100))}
            </p>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Danh mục *</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value, subcategory: '' })} className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black/20">
                {CATEGORY_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Danh mục con</label>
              <select value={form.subcategory} onChange={(e) => setForm({ ...form, subcategory: e.target.value })} className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black/20">
                <option value="">-- Chọn --</option>
                {(SUBCATEGORY_OPTIONS[form.category] || []).map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ảnh sản phẩm <span className="text-xs text-gray-400">(tối đa 5 ảnh)</span>
            </label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setForm({ ...form, images: Array.from(e.target.files || []).slice(0, 5) })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm file:mr-3 file:px-3 file:py-1 file:rounded-md file:border-0 file:bg-black file:text-white file:text-sm file:font-medium file:cursor-pointer focus:outline-none focus:ring-2 focus:ring-black/20"
            />
            {form.images && form.images.length > 0 && (
              <p className="text-xs text-emerald-600 mt-1">Đã chọn {form.images.length} ảnh</p>
            )}
            {editId && (!form.images || form.images.length === 0) && (
              <p className="text-xs text-gray-400 mt-1">Bỏ trống nếu không muốn đổi ảnh</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Size</label>
            <div className="flex flex-wrap gap-3">
              {AVAILABLE_SIZES.map((s) => (
                <label key={s} className="inline-flex items-center gap-1.5 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.sizes.includes(s)}
                    onChange={() => toggle('sizes', s)}
                    className="accent-black w-4 h-4"
                  />
                  <span>{s}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Màu sắc</label>
            <div className="flex items-center gap-3 mb-3">
              <input
                type="color"
                value={pickedColor}
                onChange={(e) => setPickedColor(e.target.value)}
                className="w-12 h-10 border border-gray-300 rounded-md cursor-pointer p-0.5"
              />
              <span className="text-sm font-mono text-gray-600 uppercase">{pickedColor}</span>
              <button
                type="button"
                onClick={() => {
                  const hex = pickedColor.toLowerCase()
                  setForm((f) => {
                    const list = f.colors || []
                    if (list.map((c) => c.toLowerCase()).includes(hex)) return f
                    return { ...f, colors: [...list, hex] }
                  })
                }}
                className="ml-auto inline-flex items-center gap-1.5 px-3 py-2 bg-black text-white text-sm rounded-md hover:bg-gray-800 transition-colors"
              >
                <Plus className="w-4 h-4" /> Thêm màu này
              </button>
            </div>
            {form.colors && form.colors.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {form.colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() =>
                      setForm((f) => ({ ...f, colors: (f.colors || []).filter((c) => c !== color) }))
                    }
                    title={`Xóa màu ${color}`}
                    className="group relative w-9 h-9 rounded-full border-2 border-gray-200 hover:border-red-500 transition-all shadow-sm"
                    style={{ backgroundColor: color }}
                  >
                    <span className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/40 rounded-full transition-colors">
                      <X className="w-4 h-4 text-white opacity-0 group-hover:opacity-100" />
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-400">Chưa có màu nào — chọn màu rồi nhấn "Thêm màu này".</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
            <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black/20 resize-none" />
          </div>

        </div>

        {/* FOOTER: Cố định dưới cùng, không bị trôi đi */}
        <div className="p-5 border-t border-gray-100 bg-gray-50 rounded-b-xl flex justify-end gap-3 shrink-0">
          <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 transition-colors font-medium">
            Hủy
          </button>
          <button type="submit" className="px-6 py-2 bg-black text-white rounded-md hover:bg-gray-800 transition-colors font-semibold shadow-sm">
            {editId ? 'Cập nhật' : 'Thêm sản phẩm'}
          </button>
        </div>

      </form>
    </div>
  </div>
)}

      {/* ════════ MODAL FORM VOUCHER ════════ */}
      {showVoucherForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg mx-4 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold">Tạo voucher mới</h2>
              <button onClick={() => setShowVoucherForm(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmitVoucher} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mã voucher *</label>
                <input
                  required
                  value={voucherForm.code}
                  onChange={(e) => setVoucherForm({ ...voucherForm, code: e.target.value.toUpperCase() })}
                  placeholder="VD: WELCOME10"
                  maxLength={20}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 font-mono uppercase focus:outline-none focus:ring-2 focus:ring-black/20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
                <input
                  value={voucherForm.description}
                  onChange={(e) => setVoucherForm({ ...voucherForm, description: e.target.value })}
                  placeholder="VD: Giảm 10% cho đơn từ 200K"
                  maxLength={255}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black/20"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Loại giảm *</label>
                  <select
                    value={voucherForm.discount_type}
                    onChange={(e) => setVoucherForm({ ...voucherForm, discount_type: e.target.value })}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black/20"
                  >
                    <option value="percent">Phần trăm (%)</option>
                    <option value="fixed">Số tiền cố định (VNĐ)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Giá trị giảm * {voucherForm.discount_type === 'percent' ? '(%)' : '(VNĐ)'}
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    max={voucherForm.discount_type === 'percent' ? 100 : undefined}
                    value={voucherForm.discount_value}
                    onChange={(e) => setVoucherForm({ ...voucherForm, discount_value: e.target.value })}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black/20"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Đơn tối thiểu (VNĐ)</label>
                  <input
                    type="number"
                    min="0"
                    value={voucherForm.min_order}
                    onChange={(e) => setVoucherForm({ ...voucherForm, min_order: e.target.value })}
                    placeholder="0"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black/20"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Trần giảm (chỉ %) <span className="text-xs text-gray-400">(VNĐ)</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={voucherForm.max_discount}
                    onChange={(e) => setVoucherForm({ ...voucherForm, max_discount: e.target.value })}
                    placeholder="Không giới hạn"
                    disabled={voucherForm.discount_type !== 'percent'}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black/20 disabled:bg-gray-50 disabled:text-gray-400"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Giới hạn sử dụng</label>
                <div className="space-y-2 p-3 border border-gray-200 rounded-md bg-gray-50">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="is_one_time"
                      checked={voucherForm.is_one_time === 1}
                      onChange={() => setVoucherForm({ ...voucherForm, is_one_time: 1 })}
                      className="accent-black w-4 h-4"
                    />
                    <span className="text-sm text-gray-700">Chỉ dùng 1 lần / tài khoản</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="is_one_time"
                      checked={voucherForm.is_one_time === 0}
                      onChange={() => setVoucherForm({ ...voucherForm, is_one_time: 0 })}
                      className="accent-black w-4 h-4"
                    />
                    <span className="text-sm text-gray-700">Dùng nhiều lần (đến khi hết số lượng)</span>
                  </label>
                </div>
              </div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Số lượt sử dụng</label>
                  <input
                    type="number"
                    min="1"
                    value={voucherForm.max_uses}
                    onChange={(e) => setVoucherForm({ ...voucherForm, max_uses: e.target.value })}
                    placeholder="Không giới hạn"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black/20"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Hạn sử dụng</label>
                  <input
                    type="date"
                    value={voucherForm.expires_at}
                    onChange={(e) => setVoucherForm({ ...voucherForm, expires_at: e.target.value })}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black/20"
                  />
                </div>
              </div>
              {voucherError && (
                <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">{voucherError}</p>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowVoucherForm(false)} className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors">Hủy</button>
                <button type="submit" className="px-5 py-2 bg-black text-white rounded-md hover:bg-gray-800 transition-colors font-medium">Tạo voucher</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  )
}
