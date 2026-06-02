// Suy ra tên màu tiếng Việt từ mã HEX (#rrggbb hoặc #rgb).
// Phân loại bằng HSL nên hoạt động với mọi mã màu admin nhập.
export function hexToVietnameseName(hex) {
  if (!hex || typeof hex !== 'string') return ''
  const raw = hex.replace('#', '').trim()
  if (!/^[0-9a-fA-F]+$/.test(raw)) return hex
  const full = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw
  if (full.length !== 6) return hex

  const r = parseInt(full.slice(0, 2), 16)
  const g = parseInt(full.slice(2, 4), 16)
  const b = parseInt(full.slice(4, 6), 16)

  // RGB → HSL
  const rN = r / 255, gN = g / 255, bN = b / 255
  const max = Math.max(rN, gN, bN)
  const min = Math.min(rN, gN, bN)
  const l = (max + min) / 2
  let h = 0, s = 0
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    if (max === rN)      h = (gN - bN) / d + (gN < bN ? 6 : 0)
    else if (max === gN) h = (bN - rN) / d + 2
    else                 h = (rN - gN) / d + 4
    h *= 60
  }

  const H = Math.round(h)
  const S = Math.round(s * 100)
  const L = Math.round(l * 100)

  // Vô sắc (đen / trắng / xám)
  if (L < 12) return 'Đen'
  if (L > 92 && S < 15) return 'Trắng'
  if (S < 12) return 'Xám'

  // Trường hợp đặc biệt theo độ sáng / bão hòa
  if (H >= 15 && H <= 45 && L < 45) return 'Nâu'
  if (H >= 30 && H <= 60 && L > 75 && S < 60) return 'Kem'
  if (H >= 200 && H <= 260 && L < 30) return 'Xanh navy'

  // Theo hue
  if (H < 15 || H >= 345) return 'Đỏ'
  if (H < 45)  return 'Cam'
  if (H < 65)  return 'Vàng'
  if (H < 150) return 'Xanh lá'
  if (H < 200) return 'Xanh ngọc'
  if (H < 260) return 'Xanh dương'
  if (H < 290) return 'Tím'
  return 'Hồng'
}
