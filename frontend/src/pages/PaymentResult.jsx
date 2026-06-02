import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import useAuthStore from '../store/useAuthStore'
import { API_URL as API } from '../utils/api'

const VARIANTS = {
  success: {
    icon:  '🎉',
    title: 'Thanh toán thành công!',
    color: 'text-green-600',
    desc:  'Đơn hàng của bạn đã được thanh toán. Email xác nhận đang được gửi tới hộp thư của bạn.',
    cta:   'Tiếp tục mua sắm',
  },
  cancel: {
    icon:  '🚫',
    title: 'Bạn đã hủy thanh toán',
    color: 'text-amber-600',
    desc:  'Đơn hàng vẫn đang chờ thanh toán. Bạn có thể vào "Đơn của tôi" để tiếp tục thanh toán.',
    cta:   'Về trang chủ',
  },
  error: {
    icon:  '❌',
    title: 'Thanh toán thất bại',
    color: 'text-red-600',
    desc:  'Có lỗi xảy ra trong quá trình thanh toán. Vui lòng thử lại hoặc liên hệ hỗ trợ.',
    cta:   'Về trang chủ',
  },
}

export default function PaymentResult({ variant = 'success' }) {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const orderId  = params.get('order')
  const { token } = useAuthStore()
  const [orderStatus, setOrderStatus] = useState(null)
  const [polls, setPolls] = useState(0)

  const v = VARIANTS[variant] || VARIANTS.success

  // Khi success: gọi /verify ngay → backend hỏi SePay → mark Paid + gửi email NẾU đã thanh toán.
  // Sau đó poll status để cập nhật UI nếu IPN tới sau (idempotent — không gửi email trùng).
  useEffect(() => {
    if (variant !== 'success' || !orderId || !token) return
    let stopped = false

    const verify = async () => {
      try {
        await fetch(`${API}/payment/verify/${orderId}`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        })
      } catch { /* ignore — sẽ poll fallback */ }
    }

    const tick = async () => {
      try {
        const res = await fetch(`${API}/orders/${orderId}/status`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (!res.ok) return
        const data = await res.json()
        if (!stopped) {
          setOrderStatus(data)
          if (data.payment_status === 'Paid') stopped = true
        }
      } catch { /* ignore */ }
    }

    verify().then(tick)
    const id = setInterval(() => {
      setPolls((p) => {
        if (p >= 6 || stopped) { clearInterval(id); return p }
        tick()
        return p + 1
      })
    }, 2000)
    return () => { stopped = true; clearInterval(id) }
  }, [variant, orderId, token])

  const isPending = variant === 'success' && orderStatus && orderStatus.payment_status !== 'Paid'

  return (
    <main className="flex-grow flex items-center justify-center px-4 py-20">
      <div className="text-center max-w-md">
        <div className="text-6xl mb-6">{v.icon}</div>
        <h1 className={`text-2xl font-black mb-3 ${v.color}`}>{v.title}</h1>
        {orderId && (
          <p className="text-sm text-gray-700 mb-2">
            Mã đơn: <span className="font-bold">#{orderId}</span>
          </p>
        )}
        <p className="text-gray-500 text-sm mb-6">{v.desc}</p>

        {isPending && (
          <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-6">
            ⏳ Đang xác nhận giao dịch với ngân hàng... Email sẽ được gửi ngay khi xác nhận xong.
          </p>
        )}

        <div className="flex flex-col gap-3 items-center">
          <button
            onClick={() => navigate('/')}
            className="inline-block bg-black text-white text-sm font-bold uppercase tracking-widest px-10 py-4 rounded-full hover:bg-gray-800 transition-colors"
          >
            {v.cta}
          </button>
          <button
            onClick={() => navigate('/profile')}
            className="text-xs text-gray-500 hover:text-black underline"
          >
            Xem đơn của tôi
          </button>
        </div>
      </div>
    </main>
  )
}
