// Base URL của backend API — đọc từ biến môi trường VITE_API_URL.
// Fallback localhost:5000/api để dev tiện, nhưng production BẮT BUỘC set .env.
//
// Khi deploy:
//   - Tạo file .env.production với VITE_API_URL=https://api.hihi-shop.com/api
//   - Hoặc cấu hình env vars trên Vercel/Netlify/Railway dashboard
//   - Build: npm run build — Vite inline giá trị này vào bundle
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
