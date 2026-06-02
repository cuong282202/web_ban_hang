import { useState, useEffect } from 'react'
import { X, Eye, EyeOff, Percent, Gift, Coins, Loader2 } from 'lucide-react'
import useAuthStore from '../../store/useAuthStore'
import { API_URL } from '../../utils/api'
import { signInWithGoogle } from '../../utils/googleAuth'

export default function AuthModal() {
  const { isAuthModalOpen, closeAuthModal, login } = useAuthStore()

  const [mode, setMode] = useState('login')           // 'login' | 'register' | 'forgot'
  const [showPassword, setShowPassword] = useState(false)
  const [form, setForm] = useState({ email: '', password: '', name: '' })
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [toast, setToast] = useState(null)             // { type: 'success'|'error', message }

  // Tự ẩn toast sau 4s
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(t)
  }, [toast])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError('')
  }

  const handleForgotPassword = async () => {
    if (!form.email.trim()) {
      setError('Vui lòng nhập email')
      return
    }
    setError('')
    setIsSubmitting(true)
    try {
      const res = await fetch(`${API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email.trim() }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setToast({ type: 'error', message: data.message || 'Không thể đặt lại mật khẩu' })
        return
      }
      setToast({ type: 'success', message: 'Mật khẩu mới đã được gửi vào email của bạn' })
      switchMode('login')
    } catch (err) {
      console.error('Lỗi forgot password:', err)
      setToast({ type: 'error', message: 'Không thể kết nối server' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (mode === 'forgot') {
      await handleForgotPassword()
      return
    }

    if (!form.email.trim() || !form.password.trim()) {
      setError('Vui lòng nhập đầy đủ thông tin')
      return
    }
    if (mode === 'register' && !form.name.trim()) {
      setError('Vui lòng nhập họ tên')
      return
    }
    setIsSubmitting(true)
    try {
      const url = mode === 'register'
        ? `${API_URL}/auth/register`
        : `${API_URL}/auth/login`
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mode === 'register'
          ? { name: form.name, email: form.email, password: form.password }
          : { email: form.email, password: form.password }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.message || 'Có lỗi xảy ra')
        return
      }
      login(data.user, data.token)
    } catch (err) {
      console.error('Lỗi chi tiết:', err)
      setError('Không thể kết nối server')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleGoogleLogin = async () => {
    setError('')
    setIsSubmitting(true)
    try {
      const credential = await signInWithGoogle()
      const res = await fetch(`${API_URL}/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setToast({ type: 'error', message: data.message || 'Đăng nhập Google thất bại' })
        return
      }
      login(data.user, data.token)
    } catch (err) {
      if (err?.cancelled) {
        // User đóng popup / huỷ — không hiển thị toast lỗi, chỉ thoát loading
        return
      }
      console.error('Lỗi Google login:', err)
      setToast({ type: 'error', message: err.message || 'Không thể đăng nhập Google' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const switchMode = (newMode) => {
    setMode(newMode)
    setError('')
    setForm({ email: '', password: '', name: '' })
    setShowPassword(false)
  }

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black/60 z-50 transition-opacity duration-300 flex items-center justify-center ${
          isAuthModalOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={closeAuthModal}
      >

      {/* Modal — centered */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-[440px] max-h-[90vh] bg-white z-50 shadow-2xl rounded-2xl overflow-y-auto transition-all duration-300 ease-out ${
          isAuthModalOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        }`}
      >
        {/* Close button */}
        <button
          onClick={closeAuthModal}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 transition-colors z-10"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>

        <div className="px-8 pt-10 pb-8">

          {/* Brand */}
          <p className="text-lg font-black tracking-tight">
            <span className="text-blue-600">HIHI</span>{' '}
            <span className="text-black">CLUB</span>
          </p>

          {/* Headline */}
          <h2 className="mt-4 text-2xl sm:text-[28px] font-black text-black leading-tight">
            Rất nhiều đặc quyền và quyền lợi mua sắm đang chờ bạn
          </h2>

          {/* Subtitle */}
          <p className="mt-3 text-sm text-gray-500">
            Quyền lợi dành riêng cho bạn khi tham gia HihiClub
          </p>

          {/* Benefits */}
          <div className="grid grid-cols-3 gap-3 mt-5">
            {[
              { icon: Percent, label: 'Voucher\nưu đãi' },
              { icon: Gift,    label: 'Quà tặng\nđộc quyền' },
              { icon: Coins,   label: 'Hoàn tiền\nCoolCash' },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex flex-col items-center text-center p-3 border border-gray-200 rounded-xl"
              >
                <Icon className="w-5 h-5 text-gray-600 mb-1.5" />
                <span className="text-[11px] font-semibold text-gray-700 whitespace-pre-line leading-tight">
                  {label}
                </span>
              </div>
            ))}
          </div>

          {/* Social login */}
          <p className="mt-7 text-xs font-semibold text-gray-500">
            Đăng nhập hoặc đăng ký (miễn phí)
          </p>
          <div className="flex gap-3 mt-3">
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isSubmitting}
              className="w-12 h-12 rounded-xl border border-gray-200 flex items-center justify-center hover:border-gray-400 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              title="Đăng nhập với Google"
            >
              <span className="font-bold text-lg" style={{ color: '#ea4335' }}>G</span>
            </button>
            <button
              type="button"
              disabled
              className="w-12 h-12 rounded-xl border border-gray-200 flex items-center justify-center opacity-60 cursor-not-allowed"
              title="Sắp ra mắt"
            >
              <span className="font-bold text-lg" style={{ color: '#1877f2' }}>f</span>
            </button>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-4 my-6">
            <hr className="flex-1 border-gray-200" />
            <span className="text-xs text-gray-400 font-medium">Hoặc</span>
            <hr className="flex-1 border-gray-200" />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">

            {/* Name (register only) */}
            {mode === 'register' && (
              <div className="relative">
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Họ và tên"
                  className="w-full border border-gray-200 rounded-full px-5 py-3.5 text-sm text-gray-700 placeholder-gray-400 outline-none focus:border-black transition-colors"
                />
              </div>
            )}

            {/* Email / Phone */}
            <div className="relative">
              <input
                type="text"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Email/SĐT của bạn"
                className="w-full border border-gray-200 rounded-full px-5 py-3.5 text-sm text-gray-700 placeholder-gray-400 outline-none focus:border-black transition-colors"
              />
            </div>

            {/* Password (ẩn khi quên mật khẩu) */}
            {mode !== 'forgot' && (
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Mật khẩu"
                  className="w-full border border-gray-200 rounded-full px-5 py-3.5 pr-12 text-sm text-gray-700 placeholder-gray-400 outline-none focus:border-black transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword
                    ? <EyeOff className="w-5 h-5" />
                    : <Eye className="w-5 h-5" />
                  }
                </button>
              </div>
            )}

            {/* Hint khi forgot */}
            {mode === 'forgot' && (
              <p className="text-xs text-gray-500 leading-relaxed px-1">
                Nhập email đăng ký, hệ thống sẽ gửi mật khẩu mới vào hộp thư của bạn.
              </p>
            )}

            {/* Error */}
            {error && (
              <p className="text-xs text-red-500 font-medium px-1">{error}</p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-black text-white text-sm font-black uppercase tracking-widest py-4 rounded-full hover:bg-gray-800 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {mode === 'login'    && (isSubmitting ? 'ĐANG ĐĂNG NHẬP...'   : 'ĐĂNG NHẬP')}
              {mode === 'register' && (isSubmitting ? 'ĐANG ĐĂNG KÝ...'     : 'ĐĂNG KÝ')}
              {mode === 'forgot'   && (isSubmitting ? 'ĐANG GỬI MAIL...'    : 'GỬI MẬT KHẨU MỚI')}
            </button>
          </form>

          {/* Footer links */}
          <div className="flex items-center justify-between mt-5">
            {mode === 'login' && (
              <>
                <button
                  onClick={() => switchMode('register')}
                  className="text-sm font-semibold text-blue-600 hover:underline"
                >
                  Đăng ký tài khoản mới
                </button>
                <button
                  onClick={() => switchMode('forgot')}
                  className="text-sm font-semibold text-blue-600 hover:underline"
                >
                  Quên mật khẩu
                </button>
              </>
            )}
            {mode === 'register' && (
              <button
                onClick={() => switchMode('login')}
                className="text-sm font-semibold text-blue-600 hover:underline"
              >
                Đã có tài khoản? Đăng nhập
              </button>
            )}
            {mode === 'forgot' && (
              <button
                onClick={() => switchMode('login')}
                className="text-sm font-semibold text-blue-600 hover:underline"
              >
                ← Quay lại đăng nhập
              </button>
            )}
          </div>
        </div>
      </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[60] animate-fadeIn">
          <div className={`px-5 py-3 rounded-full shadow-lg text-sm font-semibold flex items-center gap-2 ${
            toast.type === 'success'
              ? 'bg-green-600 text-white'
              : 'bg-red-600 text-white'
          }`}>
            <span>{toast.type === 'success' ? '✓' : '✕'}</span>
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </>
  )
}
