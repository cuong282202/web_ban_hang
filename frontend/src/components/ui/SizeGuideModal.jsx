import { useState, useEffect } from 'react'
import { X } from 'lucide-react'

const SIZE_CHART = [
  { size: 'S',   heightMin: 155, heightMax: 160, weightMin: 48, weightMax: 55, bodyLength: 68, chest: 50, shoulder: 43, sleeve: 21 },
  { size: 'M',   heightMin: 160, heightMax: 165, weightMin: 55, weightMax: 62, bodyLength: 70, chest: 52, shoulder: 44, sleeve: 22 },
  { size: 'L',   heightMin: 165, heightMax: 170, weightMin: 62, weightMax: 70, bodyLength: 72, chest: 54, shoulder: 46, sleeve: 23 },
  { size: 'XL',  heightMin: 170, heightMax: 175, weightMin: 70, weightMax: 78, bodyLength: 74, chest: 56, shoulder: 48, sleeve: 24 },
  { size: 'XXL', heightMin: 175, heightMax: 180, weightMin: 78, weightMax: 85, bodyLength: 76, chest: 58, shoulder: 50, sleeve: 25 },
]

function calculateSize(h, w) {
  const height = Number(h)
  const weight = Number(w)
  if (!height || !weight) return null

  const exact = SIZE_CHART.find(
    (r) => height >= r.heightMin && height <= r.heightMax && weight >= r.weightMin && weight <= r.weightMax
  )
  if (exact) return exact.size

  let best = SIZE_CHART[0]
  let bestScore = Infinity
  for (const r of SIZE_CHART) {
    const hMid = (r.heightMin + r.heightMax) / 2
    const wMid = (r.weightMin + r.weightMax) / 2
    const score = Math.abs(height - hMid) + Math.abs(weight - wMid) * 1.5
    if (score < bestScore) { bestScore = score; best = r }
  }
  return best.size
}

export default function SizeGuideModal({ isOpen, onClose }) {
  const [height, setHeight] = useState('')
  const [weight, setWeight] = useState('')
  const [result, setResult] = useState(null)
  const [touched, setTouched] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    const handleEsc = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handleEsc)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleEsc)
      document.body.style.overflow = ''
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleCalculate = () => {
    setTouched(true)
    const size = calculateSize(height, weight)
    setResult(size)
  }

  const handleReset = () => {
    setHeight('')
    setWeight('')
    setResult(null)
    setTouched(false)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[92vh] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-7 py-4 border-b border-gray-100 bg-white">
          <div>
            <h2 className="text-base sm:text-xl font-black text-black uppercase tracking-wide">
              Hướng dẫn chọn size
            </h2>
            <p className="text-[11px] sm:text-xs text-gray-500 mt-0.5">
              Nhập thông số để nhận gợi ý size phù hợp nhất với bạn
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
            aria-label="Đóng"
          >
            <X className="w-5 h-5 text-gray-700" />
          </button>
        </div>

        {/* Body (scrollable) */}
        <div className="overflow-y-auto px-5 sm:px-7 py-5 sm:py-6 space-y-6 sm:space-y-8">

          {/* PHẦN 1: Bộ tính toán */}
          <section>
            <h3 className="text-sm sm:text-base font-bold text-black mb-3 sm:mb-4 flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-6 h-6 bg-black text-white rounded-full text-xs font-black">1</span>
              Công cụ gợi ý size
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
                  Chiều cao (cm)
                </label>
                <input
                  type="number"
                  min="100"
                  max="220"
                  placeholder="VD: 168"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  className="w-full h-11 sm:h-12 px-4 rounded-full border border-gray-200 text-sm text-gray-800 placeholder-gray-400 outline-none focus:border-black focus:ring-2 focus:ring-black/10 transition-all"
                />
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
                  Cân nặng (kg)
                </label>
                <input
                  type="number"
                  min="30"
                  max="150"
                  placeholder="VD: 60"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full h-11 sm:h-12 px-4 rounded-full border border-gray-200 text-sm text-gray-800 placeholder-gray-400 outline-none focus:border-black focus:ring-2 focus:ring-black/10 transition-all"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 mt-4">
              <button
                onClick={handleCalculate}
                disabled={!height || !weight}
                className="flex-1 bg-black text-white text-xs sm:text-sm font-black uppercase tracking-widest py-3 sm:py-3.5 rounded-full hover:bg-gray-800 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Tính toán
              </button>
              {touched && (
                <button
                  onClick={handleReset}
                  className="sm:w-32 bg-white text-gray-700 text-xs sm:text-sm font-bold uppercase tracking-wide py-3 sm:py-3.5 rounded-full border border-gray-200 hover:border-black transition-all"
                >
                  Nhập lại
                </button>
              )}
            </div>

            {/* Kết quả */}
            {touched && result && (
              <div className="mt-5 p-4 sm:p-5 bg-orange-50 border border-orange-200 rounded-xl sm:rounded-2xl flex items-center gap-3 sm:gap-4">
                <div className="shrink-0 w-12 h-12 sm:w-14 sm:h-14 bg-orange-500 text-white rounded-full flex items-center justify-center font-black text-base sm:text-lg shadow-md">
                  {result}
                </div>
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-bold text-orange-900">
                    Size {result} – Hoàn hảo cho sự thoải mái và vừa vặn!
                  </p>
                  <p className="text-[11px] sm:text-xs text-orange-700/80 mt-0.5">
                    Gợi ý dựa trên chiều cao {height}cm và cân nặng {weight}kg.
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* PHẦN 2: Bảng thông số */}
          <section>
            <h3 className="text-sm sm:text-base font-bold text-black mb-3 sm:mb-4 flex items-center gap-2">
              <span className="inline-flex items-center justify-center w-6 h-6 bg-black text-white rounded-full text-xs font-black">2</span>
              Bảng thông số chi tiết
            </h3>

            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full text-xs sm:text-sm border-collapse min-w-[640px]">
                <thead>
                  <tr className="bg-gray-50 text-gray-700">
                    <th className="px-3 py-3 text-left font-bold border-b border-gray-200">Size</th>
                    <th className="px-3 py-3 text-left font-bold border-b border-gray-200">Chiều cao (cm)</th>
                    <th className="px-3 py-3 text-left font-bold border-b border-gray-200">Cân nặng (kg)</th>
                    <th className="px-3 py-3 text-left font-bold border-b border-gray-200">Dài thân</th>
                    <th className="px-3 py-3 text-left font-bold border-b border-gray-200">Ngang ngực</th>
                    <th className="px-3 py-3 text-left font-bold border-b border-gray-200">Ngang vai</th>
                    <th className="px-3 py-3 text-left font-bold border-b border-gray-200">Dài tay</th>
                  </tr>
                </thead>
                <tbody>
                  {SIZE_CHART.map((row) => {
                    const isMatch = result === row.size
                    return (
                      <tr
                        key={row.size}
                        className={`border-b border-gray-100 last:border-0 transition-colors ${
                          isMatch ? 'bg-orange-50' : 'hover:bg-gray-50'
                        }`}
                      >
                        <td className="px-3 py-3 font-black text-black">
                          {row.size}
                          {isMatch && (
                            <span className="ml-1.5 inline-block text-[10px] font-bold text-orange-600 align-middle">
                              ← bạn
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3 text-gray-700">{row.heightMin} – {row.heightMax}</td>
                        <td className="px-3 py-3 text-gray-700">{row.weightMin} – {row.weightMax}</td>
                        <td className="px-3 py-3 text-gray-700">{row.bodyLength}</td>
                        <td className="px-3 py-3 text-gray-700">{row.chest}</td>
                        <td className="px-3 py-3 text-gray-700">{row.shoulder}</td>
                        <td className="px-3 py-3 text-gray-700">{row.sleeve}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <p className="text-[11px] sm:text-xs text-gray-500 mt-3 leading-relaxed">
              * Số đo có thể sai lệch 1-2cm do đặc thù chất liệu. Nếu bạn ở giữa 2 size, nên chọn size lớn hơn để thoải mái.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
