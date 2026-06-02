import { useNavigate } from 'react-router-dom'
import useCartStore from '../../store/useCartStore'
import { hexToVietnameseName } from '../../utils/colorName'

const formatVND = (price) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)

export default function SideCart() {
  const navigate = useNavigate()
  const { cartItems, isOpen, toggleCart, removeFromCart, updateQuantity } = useCartStore()

  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <>
      {/* Overlay */}
      <div
        onClick={toggleCart}
        className={`fixed inset-0 bg-black/40 z-40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden="true"
      />

      {/* Side panel: full-width trên mobile, 384px trên md+ */}
      <div
        className={`fixed top-0 right-0 h-full w-full md:w-96 bg-white z-50 shadow-2xl flex flex-col
          transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
        aria-label="Giỏ hàng"
        role="dialog"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 sm:py-5 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-black uppercase tracking-wide">Giỏ hàng</h2>
            {totalCount > 0 && (
              <span className="bg-black text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {totalCount}
              </span>
            )}
          </div>
          <button
            onClick={toggleCart}
            aria-label="Đóng giỏ hàng"
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Cart items */}
        <div className="flex-grow overflow-y-auto px-4 sm:px-6 py-4">
          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-16 h-16 text-gray-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                <path strokeLinecap="round" d="M3 6h18M16 10a4 4 0 01-8 0" />
              </svg>
              <p className="text-gray-400 text-sm">Giỏ hàng của bạn đang trống</p>
              <button
                onClick={toggleCart}
                className="text-sm font-bold underline underline-offset-2 hover:text-gray-600 transition-colors"
              >
                Tiếp tục mua sắm
              </button>
            </div>
          ) : (
            <ul className="flex flex-col gap-5">
              {cartItems.map((item) => (
                <li key={item.key} className="flex gap-4">
                  {/* Thumbnail */}
                  <div className="w-20 h-24 bg-gray-100 rounded-lg flex-shrink-0 flex items-center justify-center overflow-hidden">
                    {item.image
                      ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      )
                    }
                  </div>

                  {/* Details */}
                  <div className="flex-grow flex flex-col gap-1.5">
                    <p className="text-sm font-semibold text-black leading-snug line-clamp-2">{item.name}</p>
                    <p className="text-xs text-gray-400">
                      {item.size && <span>Size: {item.size}</span>}
                      {item.size && item.color && <span> · </span>}
                      {item.color && (
                        <span className="inline-flex items-center gap-1">
                          Màu:
                          <span className="inline-block w-3 h-3 rounded-sm border border-gray-300 align-middle" style={{ backgroundColor: item.color }} />
                          {hexToVietnameseName(item.color)}
                        </span>
                      )}
                    </p>
                    <p className="text-sm font-bold">{formatVND(item.price)}</p>

                    {/* Quantity + Remove */}
                    <div className="flex items-center justify-between mt-1">
                      <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                        <button
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors text-lg leading-none"
                        >
                          −
                        </button>
                        <span className="w-8 h-8 flex items-center justify-center text-sm font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors text-lg leading-none"
                        >
                          +
                        </button>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.key)}
                        className="text-xs text-gray-400 hover:text-red-500 transition-colors underline underline-offset-2"
                      >
                        Xóa
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer — total + checkout */}
        {cartItems.length > 0 && (
          <div className="border-t border-gray-100 px-4 sm:px-6 py-4 sm:py-5 flex flex-col gap-3 sm:gap-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Tạm tính</span>
              <span className="text-base font-black">{formatVND(total)}</span>
            </div>
            <p className="text-xs text-gray-400 -mt-2">Phí vận chuyển sẽ được tính ở trang thanh toán</p>
            <button
              onClick={() => { toggleCart(); navigate('/checkout') }}
              className="w-full bg-black text-white text-sm font-black uppercase tracking-widest py-4 rounded-xl hover:bg-gray-800 active:scale-[0.98] transition-all"
            >
              Thanh toán →
            </button>
            <button
              onClick={toggleCart}
              className="w-full text-sm font-semibold text-gray-500 hover:text-black transition-colors py-1"
            >
              Tiếp tục mua sắm
            </button>
          </div>
        )}
      </div>
    </>
  )
}
