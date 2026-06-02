require('dotenv').config()
const express = require('express')
const cors    = require('cors')
const { connectDB } = require('./src/config/db')

const app  = express()
const PORT = process.env.PORT || 5000

// ── Middleware ──
app.use(cors())
app.use(express.json())

// ── Routes ──
app.get('/', (_req, res) => {
  res.json({ message: 'SQL Server Backend is running...', status: 'ok' })
})
const authRoutes = require('./src/routes/authRoutes')
app.use('/api/auth', authRoutes)

const productRoutes = require('./src/routes/productRoutes')
app.use('/api/products', productRoutes)

const orderRoutes = require('./src/routes/orderRoutes')
app.use('/api/orders', orderRoutes)

const reviewRoutes = require('./src/routes/reviewRoutes')
app.use('/api/reviews', reviewRoutes)

const userRoutes = require('./src/routes/userRoutes')
app.use('/api/users', userRoutes)

const paymentRoutes = require('./src/routes/paymentRoutes')
app.use('/api/payment', paymentRoutes)

const voucherRoutes = require('./src/routes/voucherRoutes')
app.use('/api/vouchers', voucherRoutes)

// ── Start server sau khi DB kết nối thành công ──
const start = async () => {
  await connectDB()
  app.listen(PORT, () => {
    console.log(`🚀 Server listening on http://localhost:${PORT}`)
  })
}

start()
