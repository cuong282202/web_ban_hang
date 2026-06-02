import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { User, ShoppingBag, LogOut, Save, ChevronDown, ChevronUp, AlertTriangle, RefreshCw, KeyRound, Eye, EyeOff, Ticket, Copy, Check } from 'lucide-react'
import useAuthStore from '../store/useAuthStore'
import { hexToVietnameseName } from '../utils/colorName'
import { API_URL as API } from '../utils/api'

const formatVND = (price) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—'

const STATUS_MAP = {
  Pending:           { label: 'Chờ xử lý',         cls: 'bg-yellow-100 text-yellow-700' },
  Processing:        { label: 'Đang xử lý',        cls: 'bg-blue-100 text-blue-700' },
  Shipping:          { label: 'Đang giao',         cls: 'bg-indigo-100 text-indigo-700' },
  Completed:         { label: 'Đã giao',           cls: 'bg-green-100 text-green-700' },
  Cancelled:         { label: 'Đã huỷ',            cls: 'bg-gray-200 text-gray-700' },
  Refund_Requested:  { label: 'Yêu cầu hoàn tiền', cls: 'bg-orange-100 text-orange-700' },
  Refunded:          { label: 'Đã hoàn tiền',      cls: 'bg-red-100 text-red-700' },
}

// ══════════════════════════════════════════════════
// Tab: Thông tin tài khoản
// ══════════════════════════════════════════════════
function ProfileTab({ token }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', dob: '', address: '' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving]   = useState(false)
  const [notice, setNotice]   = useState(null)

  useEffect(() => {
    fetch(`${API}/users/profile`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((u) => {
        setForm({
          name:    u.name || '',
          email:   u.email || '',
          phone:   u.phone || '',
          dob:     u.dob ? u.dob.substring(0, 10) : '',
          address: u.address || '',
        })
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [token])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setNotice(null)
    try {
      const res = await fetch(`${API}/users/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          name:    form.name,
          phone:   form.phone,
          dob:     form.dob || null,
          address: form.address,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Lỗi cập nhật')
      setNotice({ type: 'success', text: 'Đã lưu thay đổi thành công!' })
    } catch (err) {
      setNotice({ type: 'error', text: err.message })
    }
    setSaving(false)
    setTimeout(() => setNotice(null), 4000)
  }

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-4 w-1/3 bg-gray-200 rounded" />
        <div className="h-11 bg-gray-200 rounded-xl" />
        <div className="h-11 bg-gray-200 rounded-xl" />
        <div className="h-11 bg-gray-200 rounded-xl" />
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <h2 className="text-lg sm:text-xl font-black text-black uppercase tracking-tight">Thông tin tài khoản</h2>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">Quản lý thông tin hồ sơ của bạn</p>
      </div>

      {notice && (
        <div className={`text-sm px-4 py-3 rounded-xl ${
          notice.type === 'success'
            ? 'bg-green-50 text-green-700 border border-green-200'
            : 'bg-red-50 text-red-600 border border-red-200'
        }`}>
          {notice.text}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Họ và tên</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-black focus:ring-2 focus:ring-gray-100 transition-all"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Email</label>
          <input
            type="email"
            value={form.email}
            readOnly
            className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-500 cursor-not-allowed"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Số điện thoại</label>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="0901234567"
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-black focus:ring-2 focus:ring-gray-100 transition-all"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Ngày sinh</label>
          <input
            type="date"
            value={form.dob}
            onChange={(e) => setForm({ ...form, dob: e.target.value })}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-black focus:ring-2 focus:ring-gray-100 transition-all"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1.5">Địa chỉ</label>
        <textarea
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          rows={3}
          placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
          className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-black focus:ring-2 focus:ring-gray-100 transition-all resize-none"
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 bg-black text-white text-sm font-bold px-6 py-3 rounded-full hover:bg-gray-800 active:scale-[0.98] transition-all disabled:opacity-50"
      >
        <Save className="w-4 h-4" />
        {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
      </button>
    </form>
  )
}

// ══════════════════════════════════════════════════
// Dialog xác nhận hoàn tiền
// ══════════════════════════════════════════════════
function RefundConfirm({ order, onClose, onConfirm, loading }) {
  if (!order) return null
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5 text-orange-600" />
          </div>
          <h3 className="text-base font-black">Xác nhận hoàn tiền</h3>
        </div>
        <p className="text-sm text-gray-600 leading-relaxed">
          Bạn chắc chắn muốn yêu cầu hoàn tiền cho đơn
          <span className="font-bold text-black"> #{order.id}</span> với tổng
          <span className="font-bold text-black"> {formatVND(order.total_amount)}</span>?
          Đơn hàng sẽ chuyển sang trạng thái chờ xử lý hoàn tiền.
        </p>
        <div className="flex gap-2 mt-5">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-4 py-2.5 rounded-full border border-gray-200 text-sm font-semibold hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Huỷ
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 px-4 py-2.5 rounded-full bg-orange-500 text-white text-sm font-bold hover:bg-orange-600 transition-colors disabled:opacity-50"
          >
            {loading ? 'Đang gửi...' : 'Xác nhận'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ══════════════════════════════════════════════════
// Tab: Lịch sử mua hàng
// ══════════════════════════════════════════════════
function OrdersTab({ token }) {
  const [orders, setOrders]   = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)
  const [openId, setOpenId]   = useState(null)
  const [refundTarget, setRefundTarget] = useState(null)
  const [refunding, setRefunding] = useState(false)

  const load = ({ silent = false } = {}) => {
    if (!silent) setLoading(true)
    fetch(`${API}/orders/my-orders`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    })
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() })
      .then((data) => { setOrders(data); setError(null); setLoading(false) })
      .catch((e) => { setError(e.message); setLoading(false) })
  }

  useEffect(() => {
    load()
    const onFocus = () => load({ silent: true })
    const onVisible = () => { if (document.visibilityState === 'visible') load({ silent: true }) }
    window.addEventListener('focus', onFocus)
    document.addEventListener('visibilitychange', onVisible)
    const intervalId = setInterval(() => {
      if (document.visibilityState === 'visible') load({ silent: true })
    }, 8000)
    return () => {
      window.removeEventListener('focus', onFocus)
      document.removeEventListener('visibilitychange', onVisible)
      clearInterval(intervalId)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  const confirmRefund = async () => {
    if (!refundTarget) return
    setRefunding(true)
    try {
      const res = await fetch(`${API}/orders/${refundTarget.id}/refund`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Lỗi hoàn tiền')
      // Cập nhật đơn trong danh sách
      setOrders((prev) => prev.map((o) => (o.id === data.id ? { ...o, status: data.status } : o)))
      setRefundTarget(null)
    } catch (e) {
      alert(e.message)
    }
    setRefunding(false)
  }

  return (
    <div>
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-black uppercase tracking-tight">Lịch sử mua hàng</h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">Xem lại các đơn hàng đã đặt và yêu cầu hoàn tiền</p>
        </div>
        <button
          type="button"
          onClick={() => load()}
          disabled={loading}
          className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-black border border-gray-200 hover:border-gray-400 px-3 py-2 rounded-full transition-colors disabled:opacity-50"
          title="Tải lại danh sách"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Tải lại
        </button>
      </div>

      {loading && (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-24 bg-gray-100 animate-pulse rounded-xl" />
          ))}
        </div>
      )}

      {!loading && error && (
        <p className="text-sm text-red-500 bg-red-50 px-4 py-3 rounded-xl">Lỗi tải dữ liệu: {error}</p>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="text-center py-16 bg-gray-50 rounded-2xl">
          <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-gray-500">Bạn chưa có đơn hàng nào</p>
        </div>
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="space-y-3">
          {orders.map((o) => {
            const status = STATUS_MAP[o.status] || { label: o.status, cls: 'bg-gray-100 text-gray-600' }
            const isOpen = openId === o.id
            const canRefund = o.status === 'Completed'

            return (
              <div key={o.id} className="border border-gray-200 rounded-xl overflow-hidden bg-white">
                {/* Order summary row */}
                <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-black text-black">Mã đơn #{o.id}</span>
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${status.cls}`}>
                        {status.label}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Ngày đặt: {formatDate(o.created_at)}</p>
                  </div>
                  <div className="flex items-center gap-3 justify-between sm:justify-end">
                    <span className="text-sm font-black text-black">{formatVND(o.total_amount)}</span>
                    <button
                      onClick={() => setOpenId(isOpen ? null : o.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-gray-600 hover:text-black border border-gray-200 rounded-full px-3 py-1.5 hover:border-black transition-colors"
                    >
                      {isOpen ? 'Ẩn' : 'Xem chi tiết'}
                      {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Expanded: items + actions */}
                {isOpen && (
                  <div className="border-t border-gray-100 bg-gray-50 p-4 sm:p-5 space-y-4">
                    {o.items && o.items.length > 0 ? (
                      <ul className="space-y-3">
                        {o.items.map((it) => (
                          <li key={it.id} className="flex gap-3">
                            <div className="w-14 h-16 bg-gray-200 rounded-lg overflow-hidden shrink-0">
                              {it.product_image && (
                                <img src={it.product_image} alt={it.product_name} className="w-full h-full object-cover" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold line-clamp-2">{it.product_name}</p>
                              <p className="text-[11px] text-gray-400 mt-0.5">
                                {[it.size && `Size: ${it.size}`, it.color && `Màu: ${hexToVietnameseName(it.color)}`]
                                  .filter(Boolean).join(' · ')}
                              </p>
                              <p className="text-xs text-gray-600 mt-1">
                                {formatVND(it.price)} × {it.quantity}
                              </p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-gray-400 italic">Không có thông tin chi tiết sản phẩm</p>
                    )}

                    {canRefund && (
                      <div className="flex justify-end pt-2 border-t border-gray-200">
                        <button
                          onClick={() => setRefundTarget(o)}
                          className="inline-flex items-center gap-1.5 bg-orange-500 text-white text-xs font-bold px-4 py-2 rounded-full hover:bg-orange-600 active:scale-[0.98] transition-all"
                        >
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Yêu cầu hoàn tiền
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      <RefundConfirm
        order={refundTarget}
        loading={refunding}
        onClose={() => !refunding && setRefundTarget(null)}
        onConfirm={confirmRefund}
      />
    </div>
  )
}

// ══════════════════════════════════════════════════
// Tab: Ví voucher
// ══════════════════════════════════════════════════
function VouchersTab({ token }) {
  const [vouchers, setVouchers] = useState([])
  const [loading, setLoading] = useState(true)
  const [copiedCode, setCopiedCode] = useState(null)

  useEffect(() => {
    fetch(`${API}/vouchers/my`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((data) => { setVouchers(Array.isArray(data) ? data : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [token])

  const handleCopy = async (code) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedCode(code)
      setTimeout(() => setCopiedCode(null), 1500)
    } catch (err) {
      // ignore
    }
  }

  const isExpired = (v) => v.expires_at && new Date(v.expires_at) < new Date()
  const available = vouchers.filter((v) => v.status === 'available' && !isExpired(v))
  const used = vouchers.filter((v) => v.status === 'used' || isExpired(v))

  const renderVoucher = (v) => {
    const expired = isExpired(v)
    const used = v.status === 'used'
    const disabled = expired || used
    return (
      <div
        key={v.user_voucher_id}
        className={`relative flex items-stretch border-2 border-dashed rounded-xl overflow-hidden ${
          disabled ? 'border-gray-200 bg-gray-50 opacity-60' : 'border-amber-300 bg-amber-50'
        }`}
      >
        <div className={`flex items-center justify-center px-4 py-4 ${disabled ? 'bg-gray-200' : 'bg-amber-200'}`}>
          <Ticket className={`w-7 h-7 ${disabled ? 'text-gray-400' : 'text-amber-700'}`} />
        </div>
        <div className="flex-1 px-4 py-3 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-sm font-bold text-gray-900">{v.code}</span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded ${disabled ? 'bg-gray-300 text-gray-600' : 'bg-red-500 text-white'}`}>
              {v.discount_type === 'percent' ? `-${v.discount_value}%` : `-${formatVND(v.discount_value)}`}
            </span>
          </div>
          {v.description && <p className="text-xs text-gray-600 mt-1 line-clamp-1">{v.description}</p>}
          <div className="flex items-center gap-2 mt-1 text-[11px] text-gray-500 flex-wrap">
            {v.min_order > 0 && <span>Đơn từ {formatVND(v.min_order)}</span>}
            {v.expires_at && (
              <span>HSD: {new Date(v.expires_at).toLocaleDateString('vi-VN')}</span>
            )}
            {used && <span className="text-purple-600 font-semibold">Đã dùng</span>}
            {expired && !used && <span className="text-red-500 font-semibold">Hết hạn</span>}
          </div>
        </div>
        {!disabled && (
          <button
            onClick={() => handleCopy(v.code)}
            className="px-3 self-stretch border-l-2 border-dashed border-amber-300 hover:bg-amber-100 transition-colors"
            title="Sao chép mã"
          >
            {copiedCode === v.code ? (
              <Check className="w-4 h-4 text-emerald-600" />
            ) : (
              <Copy className="w-4 h-4 text-amber-700" />
            )}
          </button>
        )}
      </div>
    )
  }

  if (loading) {
    return <p className="text-gray-400 text-sm">Đang tải...</p>
  }

  return (
    <div>
      <h2 className="text-xl sm:text-2xl font-black mb-2 flex items-center gap-2">
        <Ticket className="w-6 h-6 text-amber-600" />
        Ví voucher
      </h2>
      <p className="text-sm text-gray-500 mb-6">Tổng cộng {vouchers.length} voucher · {available.length} có thể dùng</p>

      {vouchers.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Ticket className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm font-semibold">Bạn chưa có voucher nào</p>
          <p className="text-xs mt-1">Truy cập trang sản phẩm để thu thập voucher khuyến mãi.</p>
        </div>
      ) : (
        <>
          {available.length > 0 && (
            <>
              <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider mb-3">Có thể sử dụng ({available.length})</h3>
              <div className="space-y-3 mb-6">
                {available.map(renderVoucher)}
              </div>
            </>
          )}
          {used.length > 0 && (
            <>
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Đã dùng / Hết hạn ({used.length})</h3>
              <div className="space-y-3">
                {used.map(renderVoucher)}
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}

// ══════════════════════════════════════════════════
// Tab: Đổi mật khẩu
// ══════════════════════════════════════════════════
function ChangePasswordTab({ token }) {
  const [form, setForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' })
  const [show, setShow] = useState({ old: false, new: false, confirm: false })
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setNotice(null)

    if (!form.oldPassword || !form.newPassword || !form.confirmPassword) {
      setNotice({ type: 'error', text: 'Vui lòng nhập đầy đủ thông tin' })
      return
    }
    if (form.newPassword.length < 6) {
      setNotice({ type: 'error', text: 'Mật khẩu mới phải có ít nhất 6 ký tự' })
      return
    }
    if (form.newPassword !== form.confirmPassword) {
      setNotice({ type: 'error', text: 'Xác nhận mật khẩu không khớp' })
      return
    }
    if (form.oldPassword === form.newPassword) {
      setNotice({ type: 'error', text: 'Mật khẩu mới phải khác mật khẩu hiện tại' })
      return
    }

    setSaving(true)
    try {
      const res = await fetch(`${API}/users/password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ oldPassword: form.oldPassword, newPassword: form.newPassword }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || 'Lỗi đổi mật khẩu')
      setNotice({ type: 'success', text: 'Đổi mật khẩu thành công!' })
      setForm({ oldPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      setNotice({ type: 'error', text: err.message })
    } finally {
      setSaving(false)
      setTimeout(() => setNotice(null), 5000)
    }
  }

  const renderField = (key, label, placeholder, showKey) => (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1.5">{label}</label>
      <div className="relative">
        <input
          type={show[showKey] ? 'text' : 'password'}
          value={form[key]}
          onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          placeholder={placeholder}
          className="w-full border border-gray-200 rounded-xl px-4 py-2.5 pr-11 text-sm outline-none focus:border-black focus:ring-2 focus:ring-gray-100 transition-all"
        />
        <button
          type="button"
          onClick={() => setShow({ ...show, [showKey]: !show[showKey] })}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 transition-colors"
        >
          {show[showKey] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  )

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-md">
      <div>
        <h2 className="text-lg sm:text-xl font-black text-black uppercase tracking-tight">Đổi mật khẩu</h2>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">Cập nhật mật khẩu để bảo mật tài khoản của bạn</p>
      </div>

      {notice && (
        <div className={`text-sm px-4 py-3 rounded-xl ${
          notice.type === 'success'
            ? 'bg-green-50 text-green-700 border border-green-200'
            : 'bg-red-50 text-red-600 border border-red-200'
        }`}>
          {notice.text}
        </div>
      )}

      {renderField('oldPassword',     'Mật khẩu hiện tại', 'Nhập mật khẩu hiện tại', 'old')}
      {renderField('newPassword',     'Mật khẩu mới',      'Tối thiểu 6 ký tự',      'new')}
      {renderField('confirmPassword', 'Xác nhận mật khẩu', 'Nhập lại mật khẩu mới',  'confirm')}

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 bg-black text-white text-sm font-bold px-6 py-3 rounded-full hover:bg-gray-800 active:scale-[0.98] transition-all disabled:opacity-50"
      >
        <KeyRound className="w-4 h-4" />
        {saving ? 'Đang đổi mật khẩu...' : 'Đổi mật khẩu'}
      </button>
    </form>
  )
}

// ══════════════════════════════════════════════════
// Main Page
// ══════════════════════════════════════════════════
export default function Profile() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { isLoggedIn, token, user, logout } = useAuthStore()
  const [tab, setTab] = useState(searchParams.get('tab') === 'orders' ? 'orders' : 'profile')

  useEffect(() => {
    if (!isLoggedIn) navigate('/')
  }, [isLoggedIn, navigate])

  if (!isLoggedIn) return null

  const MENU = [
    { id: 'profile',  label: 'Thông tin tài khoản', icon: User },
    { id: 'orders',   label: 'Lịch sử mua hàng',    icon: ShoppingBag },
    { id: 'vouchers', label: 'Ví voucher',          icon: Ticket },
    { id: 'password', label: 'Đổi mật khẩu',        icon: KeyRound },
  ]

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <main className="flex-grow bg-gray-50">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10">

        {/* Breadcrumb */}
        <nav className="text-[11px] sm:text-sm text-gray-400 mb-4 sm:mb-6 flex gap-1.5 items-center">
          <a href="/" className="hover:text-black transition-colors">Trang chủ</a>
          <span>/</span>
          <span className="text-gray-700 font-medium">Tài khoản</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-4 sm:gap-8">

          {/* ── LEFT: Sidebar menu ── */}
          <aside className="bg-white rounded-2xl shadow-sm p-4 h-fit">
            {/* User header */}
            <div className="flex items-center gap-3 pb-4 border-b border-gray-100 mb-3">
              <div className="w-11 h-11 bg-black text-white rounded-full flex items-center justify-center text-sm font-black shrink-0">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-black truncate">{user?.name || 'Người dùng'}</p>
                <p className="text-[11px] text-gray-500 truncate">{user?.email}</p>
              </div>
            </div>

            <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
              {MENU.map((m) => {
                const Icon = m.icon
                const active = tab === m.id
                return (
                  <button
                    key={m.id}
                    onClick={() => setTab(m.id)}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-black text-white'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-black'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {m.label}
                  </button>
                )
              })}
              <button
                onClick={handleLogout}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-50 transition-colors whitespace-nowrap"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                Đăng xuất
              </button>
            </nav>
          </aside>

          {/* ── RIGHT: Content ── */}
          <section className="bg-white rounded-2xl shadow-sm p-5 sm:p-8 min-h-[400px]">
            {tab === 'profile'  && <ProfileTab        token={token} />}
            {tab === 'orders'   && <OrdersTab         token={token} />}
            {tab === 'vouchers' && <VouchersTab       token={token} />}
            {tab === 'password' && <ChangePasswordTab token={token} />}
          </section>
        </div>
      </div>
    </main>
  )
}
