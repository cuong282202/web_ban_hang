import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import SideCart from './components/ui/SideCart'
import AuthModal from './components/ui/AuthModal'
import Home from './pages/Home'
import ProductDetail from './pages/ProductDetail'
import Checkout from './pages/Checkout'
import PaymentResult from './pages/PaymentResult'
import Category from './pages/Category'
import Admin from './pages/Admin'
import Profile from './pages/Profile'
import NewArrivals from './pages/NewArrivals'
import Sale from './pages/Sale'
import ProtectedRoute from './components/auth/ProtectedRoute'

// Header & Footer ẩn ở các route admin để có không gian làm việc riêng cho dashboard
function AppShell() {
  const { pathname } = useLocation()
  const isAdminRoute = pathname.startsWith('/admin')

  return (
    <div className="min-h-screen flex flex-col">
      {!isAdminRoute && <Header />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/category/:category" element={<Category />} />
        <Route path="/new" element={<NewArrivals />} />
        <Route path="/sale" element={<Sale />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/payment/success" element={<PaymentResult variant="success" />} />
        <Route path="/payment/cancel"  element={<PaymentResult variant="cancel" />} />
        <Route path="/payment/error"   element={<PaymentResult variant="error" />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/admin" element={<ProtectedRoute><Admin /></ProtectedRoute>} />
      </Routes>
      {!isAdminRoute && <Footer />}
      {!isAdminRoute && <SideCart />}
      {!isAdminRoute && <AuthModal />}
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  )
}
