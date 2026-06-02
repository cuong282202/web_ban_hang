import { Link } from 'react-router-dom'

const formatVND = (price) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)

export default function ProductCard({ product }) {
  const { id, name, price, originalPrice, badge, image_url } = product

  return (
    <Link to={`/product/${id}`} className="group relative flex flex-col cursor-pointer">

      {/* Image area — aspect 3:4 */}
      <div className="relative aspect-[3/4] bg-gray-100 overflow-hidden rounded-lg">

        {/* Badge */}
        {badge && (
          <span className="absolute top-2 left-2 z-10 bg-black text-white text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full">
            {badge}
          </span>
        )}

        {image_url ? (
          <img
            src={image_url}
            alt={name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-gray-400">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}

        {/* Add to cart — slides up on hover */}
        <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-200 ease-out">
          <button className="w-full bg-black text-white text-xs font-bold uppercase tracking-widest py-3 hover:bg-gray-800 active:scale-95 transition-colors">
            + Thêm vào giỏ
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="mt-3 flex flex-col gap-1 px-0.5">
        <p className="text-sm text-gray-600 font-normal leading-snug line-clamp-2">
          {name}
        </p>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-black">{formatVND(price)}</span>
          {originalPrice && (
            <span className="text-xs text-gray-400 line-through">{formatVND(originalPrice)}</span>
          )}
        </div>
      </div>
    </Link>
  )
}
