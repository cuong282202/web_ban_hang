import { useState } from 'react'
import useCartStore from '../store/useCartStore'
import useAuthStore from '../store/useAuthStore'
import { hexToVietnameseName } from '../utils/colorName'
import { API_URL as API } from '../utils/api'

const SHIPPING_FEE = 30000

const formatVND = (price) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)

const PAYMENT_METHODS = [
  {
    id: 'cod',
    label: 'Thanh toán khi nhận hàng (COD)',
    description: 'Trả tiền mặt khi nhận hàng tại nhà',
    icon: '💵',
  },
  {
    id: 'bank',
    label: 'Chuyển khoản ngân hàng',
    description: 'Chuyển khoản trước, đơn xử lý sau khi xác nhận',
    icon: '🏦',
  },
]

export default function Checkout() {
  const { cartItems, clearCart } = useCartStore()
  const { token, isLoggedIn, openAuthModal } = useAuthStore()
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '' })
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [orderId, setOrderId] = useState(null)

  // Voucher state
  const [voucherInput, setVoucherInput] = useState('')
  const [appliedVoucher, setAppliedVoucher] = useState(null)   // { code, discount, ... }
  const [voucherError, setVoucherError] = useState('')
  const [voucherChecking, setVoucherChecking] = useState(false)

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const discount = appliedVoucher?.discount || 0
  const shippingFee = cartItems.length > 0 ? (subtotal >= 200000 ? 0 : SHIPPING_FEE) : 0
  const total = Math.max(0, subtotal - discount) + shippingFee

  const handleApplyVoucher = async () => {
    setVoucherError('')
    if (!voucherInput.trim()) {
      setVoucherError('Vui lòng nhập mã voucher')
      return
    }
    if (!isLoggedIn) {
      setVoucherError('Vui lòng đăng nhập để dùng voucher')
      openAuthModal?.()
      return
    }
    setVoucherChecking(true)
    try {
      const res = await fetch(`${API}/vouchers/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ code: voucherInput.trim().toUpperCase(), subtotal }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setVoucherError(data.message || `Lỗi ${res.status}`)
        setAppliedVoucher(null)
      } else {
        setAppliedVoucher(data)
      }
    } catch (err) {
      setVoucherError('Không thể kết nối tới máy chủ')
    }
    setVoucherChecking(false)
  }

  const handleRemoveVoucher = () => {
    setAppliedVoucher(null)
    setVoucherInput('')
    setVoucherError('')
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim())    e.name    = 'Vui lòng nhập họ và tên'
    if (!/^0\d{9}$/.test(form.phone.trim())) e.phone = 'Số điện thoại không hợp lệ (10 số, bắt đầu bằng 0)'
    if (!/\S+@\S+\.\S+/.test(form.email.trim())) e.email = 'Email không hợp lệ'
    if (!form.address.trim()) e.address = 'Vui lòng nhập địa chỉ giao hàng'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')

    if (!isLoggedIn) {
      setSubmitError('Vui lòng đăng nhập để đặt hàng.')
      openAuthModal?.()
      return
    }

    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})

    if (cartItems.length === 0) {
      setSubmitError('Giỏ hàng đang trống.')
      return
    }

    const itemsPayload = cartItems.map((it) => ({
      product_id:    it.id,
      product_name:  it.name,
      product_image: it.image || '',
      price:         it.price,
      quantity:      it.quantity,
      size:          it.size || null,
      color:         it.color || null,
    }))

    setIsSubmitting(true)
    try {
      const res = await fetch(`${API}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: itemsPayload,
          shipping: {
            name:    form.name.trim(),
            phone:   form.phone.trim(),
            email:   form.email.trim(),
            address: form.address.trim(),
          },
          payment_method: paymentMethod,
          voucher_code:   appliedVoucher?.code || null,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setSubmitError(data.message || `Đặt hàng thất bại (HTTP ${res.status})`)
        setIsSubmitting(false)
        return
      }
      setOrderId(data.id)
      // Nếu là chuyển khoản → khởi tạo phiên SePay rồi POST sang cổng thanh toán
      if (paymentMethod === 'bank' && data.requires_payment) {
        const initRes = await fetch(`${API}/payment/init/${data.id}`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        })
        const initData = await initRes.json().catch(() => ({}))
        if (!initRes.ok) {
          setSubmitError(initData.message || 'Không thể khởi tạo phiên thanh toán SePay')
          setIsSubmitting(false)
          return
        }
        // Clear cart trước khi redirect — đơn đã giữ stock, user có thể vào "Đơn của tôi" xem lại
        clearCart()
        submitToSepay(initData.action_url, initData.fields)
        return
      }
      clearCart()
      setSubmitted(true)
    } catch (err) {
      setSubmitError('Không thể kết nối tới máy chủ. Vui lòng thử lại.')
      console.error('Lỗi đặt hàng:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <main className="flex-grow flex items-center justify-center px-4 py-20">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-6">🎉</div>
          <h1 className="text-2xl font-black mb-3">Đặt hàng thành công!</h1>
          {orderId && (
            <p className="text-sm text-gray-700 mb-2">
              Mã đơn: <span className="font-bold">#{orderId}</span>
            </p>
          )}
          <p className="text-gray-500 text-sm mb-8">
            Cảm ơn bạn đã mua hàng. Email xác nhận đã được gửi tới hộp thư của bạn. Chúng tôi sẽ liên hệ xác nhận đơn trong vòng 30 phút.
          </p>
          <a
            href="/"
            className="inline-block bg-black text-white text-sm font-bold uppercase tracking-widest px-10 py-4 rounded-full hover:bg-gray-800 transition-colors"
          >
            Tiếp tục mua sắm
          </a>
        </div>
      </main>
    )
  }

  return (
    <main className="flex-grow bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* Breadcrumb */}
        <nav className="text-xs text-gray-400 mb-8 flex gap-1.5 items-center">
          <a href="/" className="hover:text-black transition-colors">Trang chủ</a>
          <span>/</span>
          <a href="#" className="hover:text-black transition-colors">Giỏ hàng</a>
          <span>/</span>
          <span className="text-gray-700 font-medium">Thanh toán</span>
        </nav>

        <h1 className="text-2xl font-black uppercase tracking-tight mb-8">Thanh toán</h1>

        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">

            {/* ── LEFT: Shipping form (3/5) ── */}
            <div className="lg:col-span-3 flex flex-col gap-6">

              {/* Shipping info card */}
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h2 className="text-sm font-black uppercase tracking-widest mb-5 pb-3 border-b border-gray-100">
                  Thông tin nhận hàng
                </h2>
                <div className="flex flex-col gap-4">

                  {/* Name */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                      Họ và tên <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Nguyễn Văn A"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className={`w-full border rounded-xl px-4 py-3 text-sm outline-none transition-all
                        ${errors.name
                          ? 'border-red-400 focus:ring-2 focus:ring-red-200'
                          : 'border-gray-200 focus:border-black focus:ring-2 focus:ring-gray-100'
                        }`}
                    />
                    {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                  </div>

                  {/* Phone + Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                        Số điện thoại <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        placeholder="0901234567"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className={`w-full border rounded-xl px-4 py-3 text-sm outline-none transition-all
                          ${errors.phone
                            ? 'border-red-400 focus:ring-2 focus:ring-red-200'
                            : 'border-gray-200 focus:border-black focus:ring-2 focus:ring-gray-100'
                          }`}
                      />
                      {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                        Email <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        placeholder="email@example.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className={`w-full border rounded-xl px-4 py-3 text-sm outline-none transition-all
                          ${errors.email
                            ? 'border-red-400 focus:ring-2 focus:ring-red-200'
                            : 'border-gray-200 focus:border-black focus:ring-2 focus:ring-gray-100'
                          }`}
                      />
                      {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                    </div>
                  </div>

                  {/* Address */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                      Địa chỉ chi tiết <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố"
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      className={`w-full border rounded-xl px-4 py-3 text-sm outline-none transition-all
                        ${errors.address
                          ? 'border-red-400 focus:ring-2 focus:ring-red-200'
                          : 'border-gray-200 focus:border-black focus:ring-2 focus:ring-gray-100'
                        }`}
                    />
                    {errors.address && <p className="text-xs text-red-500 mt-1">{errors.address}</p>}
                  </div>
                </div>
              </div>

              {/* Payment method card */}
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h2 className="text-sm font-black uppercase tracking-widest mb-5 pb-3 border-b border-gray-100">
                  Phương thức thanh toán
                </h2>
                <div className="flex flex-col gap-3">
                  {PAYMENT_METHODS.map((method) => (
                    <label
                      key={method.id}
                      className={`flex items-start gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all
                        ${paymentMethod === method.id
                          ? 'border-black bg-gray-50'
                          : 'border-gray-200 hover:border-gray-300'
                        }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value={method.id}
                        checked={paymentMethod === method.id}
                        onChange={() => setPaymentMethod(method.id)}
                        className="mt-0.5 accent-black"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-lg leading-none">{method.icon}</span>
                          <span className="text-sm font-semibold">{method.label}</span>
                        </div>
                        <p className="text-xs text-gray-400 mt-1">{method.description}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* ── RIGHT: Order summary (2/5) ── */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl p-6 shadow-sm sticky top-24">
                <h2 className="text-sm font-black uppercase tracking-widest mb-5 pb-3 border-b border-gray-100">
                  Tóm tắt đơn hàng
                </h2>

                {/* Item list */}
                {cartItems.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-6">Giỏ hàng đang trống</p>
                ) : (
                  <ul className="flex flex-col gap-4 mb-6">
                    {cartItems.map((item) => (
                      <li key={item.key} className="flex gap-3 items-start">
                        {/* Thumbnail */}
                        <div className="relative w-16 h-20 bg-gray-100 rounded-lg flex-shrink-0 flex items-center justify-center overflow-hidden">
                          {item.image
                            ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                            : (
                              <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                            )
                          }
                          <span className="absolute -top-1.5 -right-1.5 bg-black text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                            {item.quantity}
                          </span>
                        </div>

                        {/* Details */}
                        <div className="flex-grow min-w-0">
                          <p className="text-xs font-semibold leading-snug line-clamp-2">{item.name}</p>
                          <p className="text-[10px] text-gray-400 mt-0.5">
                            {[item.size && `Size: ${item.size}`, item.color && `Màu: ${hexToVietnameseName(item.color)}`]
                              .filter(Boolean).join(' · ')}
                          </p>
                        </div>

                        <span className="text-xs font-bold flex-shrink-0">{formatVND(item.price * item.quantity)}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Voucher input */}
                {cartItems.length > 0 && (
                  <div className="pt-4 border-t border-gray-100 mb-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-2">Mã giảm giá</label>
                    {appliedVoucher ? (
                      <div className="flex items-center justify-between gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                        <div className="min-w-0">
                          <p className="text-xs font-mono font-bold text-emerald-700">{appliedVoucher.code}</p>
                          <p className="text-[11px] text-emerald-600">Đã áp dụng · giảm {formatVND(appliedVoucher.discount)}</p>
                        </div>
                        <button
                          type="button"
                          onClick={handleRemoveVoucher}
                          className="text-xs text-emerald-700 hover:underline shrink-0"
                        >
                          Bỏ
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Nhập mã voucher"
                            value={voucherInput}
                            onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                            className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm font-mono uppercase outline-none focus:border-black focus:ring-2 focus:ring-gray-100"
                          />
                          <button
                            type="button"
                            onClick={handleApplyVoucher}
                            disabled={voucherChecking}
                            className="px-4 py-2 bg-black text-white text-xs font-bold rounded-xl hover:bg-gray-800 transition-colors disabled:opacity-60"
                          >
                            {voucherChecking ? '...' : 'Áp dụng'}
                          </button>
                        </div>
                        {voucherError && (
                          <p className="text-[11px] text-red-500 mt-1">{voucherError}</p>
                        )}
                      </>
                    )}
                  </div>
                )}

                {/* Price breakdown */}
                <div className="flex flex-col gap-2.5 pt-4 border-t border-gray-100">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Tạm tính</span>
                    <span className="font-semibold">{formatVND(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-emerald-600 font-medium">Voucher {appliedVoucher?.code}</span>
                      <span className="text-emerald-600 font-medium">-{formatVND(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Phí giao hàng</span>
                    <span className="font-semibold">
                      {cartItems.length > 0 ? formatVND(SHIPPING_FEE) : '—'}
                    </span>
                  </div>
                  {subtotal >= 200000 && cartItems.length > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-green-600 font-medium">Miễn phí vận chuyển</span>
                      <span className="text-green-600 font-medium">-{formatVND(SHIPPING_FEE)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-black pt-3 border-t border-gray-100">
                    <span>Tổng thanh toán</span>
                    <span>{formatVND(total)}</span>
                  </div>
                </div>

                {/* Error message */}
                {submitError && (
                  <p className="mt-4 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {submitError}
                  </p>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={cartItems.length === 0 || isSubmitting}
                  className="mt-6 w-full bg-black text-white text-sm font-black uppercase tracking-widest py-4 rounded-xl hover:bg-gray-800 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Đang đặt hàng...' : 'Đặt hàng'}
                </button>

                {/* Trust note */}
                <p className="text-[10px] text-gray-400 text-center mt-3 leading-relaxed">
                  🔒 Thông tin của bạn được bảo mật tuyệt đối
                </p>
              </div>
            </div>

          </div>
        </form>
      </div>
    </main>
  )
}

// Dựng form ẩn POST sang SePay — auto submit. Sau bước này browser chuyển hẳn sang trang SePay.
function submitToSepay(actionUrl, fields) {
  const form = document.createElement('form')
  form.method = 'POST'
  form.action = actionUrl
  form.style.display = 'none'
  Object.entries(fields).forEach(([name, value]) => {
    const input = document.createElement('input')
    input.type = 'hidden'
    input.name = name
    input.value = value == null ? '' : String(value)
    form.appendChild(input)
  })
  document.body.appendChild(form)
  form.submit()
}
