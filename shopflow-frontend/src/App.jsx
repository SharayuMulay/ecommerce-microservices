import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Navbar            from './components/common/Navbar'
import ChatBot           from './components/chatbot/ChatBot'
import HomePage          from './pages/HomePage'
import ProductsPage      from './pages/ProductsPage'
import ProductDetailPage from './pages/ProductDetailPage'
import CartPage          from './pages/CartPage'
import CheckoutPage      from './pages/CheckoutPage'
import OrdersPage        from './pages/OrdersPage'
import OrderDetailPage   from './pages/OrderDetailPage'
import LoginPage         from './pages/LoginPage'
import RegisterPage      from './pages/RegisterPage'

const ProtectedRoute = ({ children }) => {
  const { token } = useSelector(s => s.auth)
  return token ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <Routes>
          <Route path="/"             element={<HomePage />} />
          <Route path="/products"     element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/cart"         element={<CartPage />} />
          <Route path="/login"        element={<LoginPage />} />
          <Route path="/register"     element={<RegisterPage />} />
          <Route path="/checkout"     element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
          <Route path="/orders"       element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
          <Route path="/orders/:id"   element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />
        </Routes>
        {/* AI Chatbot — visible on every page */}
        <ChatBot />
      </div>
    </Router>
  )
}
