import { useSelector, useDispatch } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { removeFromCart, updateQuantity, selectCartTotal } from '../store/slices/cartSlice'
import { MOCK_PRODUCTS } from '../utils/mockData'

export default function CartPage() {
  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const items     = useSelector(s => s.cart.items)
  const total     = useSelector(selectCartTotal)
  const { token } = useSelector(s => s.auth)
  const count     = items.reduce((s,i) => s + i.quantity, 0)
  const savings   = items.reduce((s,i) => {
    const p = MOCK_PRODUCTS.find(p => p.id === i.productId)
    return s + (p?.originalPrice ? (p.originalPrice - p.price)*i.quantity : 0)
  }, 0)

  if (items.length === 0) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center py-16 max-w-sm mx-auto">
        <div className="text-8xl mb-6">🛒</div>
        <h2 className="text-3xl font-black font-display text-gray-900 mb-3">Your cart is empty</h2>
        <p className="text-gray-500 mb-8">Looks like you haven't added anything yet. Let's fix that!</p>
        <Link to="/products" className="btn-primary inline-block px-8 py-3.5 text-lg">Start Shopping →</Link>
      </div>
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-4xl font-black font-display text-gray-900 mb-8">
        Shopping Cart <span className="text-orange-500">({count} items)</span>
      </h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {/* Select All */}
          <div className="bg-white rounded-2xl border border-gray-100 px-6 py-4 flex items-center justify-between shadow-sm">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-4 h-4 accent-orange-500"/>
              <span className="font-semibold text-gray-700">Select All ({count} items)</span>
            </label>
            <button onClick={() => items.forEach(i => dispatch(removeFromCart(i.productId)))}
              className="text-sm text-red-500 hover:text-red-600 font-medium transition-colors">Remove All</button>
          </div>

          {items.map(item => {
            const product = MOCK_PRODUCTS.find(p => p.id === item.productId)
            const discount = product?.originalPrice ? Math.round((1 - product.price/product.originalPrice)*100) : 0
            return (
              <div key={item.productId} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex gap-5">
                  <input type="checkbox" defaultChecked className="w-4 h-4 accent-orange-500 flex-shrink-0 mt-2"/>
                  <Link to={`/products/${item.productId}`} className="w-24 h-24 bg-gray-50 rounded-xl overflow-hidden flex-shrink-0 hover:opacity-80 transition-opacity">
                    <img src={product?.imageUrl || ''} alt={item.productName}
                      className="w-full h-full object-cover"
                      onError={e => e.target.src=`https://ui-avatars.com/api/?name=${encodeURIComponent(item.productName)}&size=100&background=f3f4f6&color=374151`}/>
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <p className="text-xs text-orange-500 font-bold uppercase">{product?.brand}</p>
                        <Link to={`/products/${item.productId}`}>
                          <h3 className="font-bold text-gray-900 hover:text-orange-500 transition-colors line-clamp-2">{item.productName}</h3>
                        </Link>
                        {discount > 0 && <span className="inline-block mt-1 text-xs bg-green-100 text-green-700 font-bold px-2 py-0.5 rounded-full">{discount}% OFF</span>}
                      </div>
                      <button onClick={() => dispatch(removeFromCart(item.productId))}
                        className="text-gray-300 hover:text-red-500 transition-colors flex-shrink-0 p-1">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                      </button>
                    </div>
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden">
                        <button onClick={() => dispatch(item.quantity > 1 ? updateQuantity({productId:item.productId,quantity:item.quantity-1}) : removeFromCart(item.productId))}
                          className="px-3 py-1.5 hover:bg-gray-50 font-bold text-lg transition-colors">−</button>
                        <span className="px-4 py-1.5 font-bold text-gray-900 border-x-2 border-gray-200">{item.quantity}</span>
                        <button onClick={() => dispatch(updateQuantity({productId:item.productId,quantity:item.quantity+1}))}
                          className="px-3 py-1.5 hover:bg-gray-50 font-bold text-lg transition-colors">+</button>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-black text-gray-900 font-display">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                        {product?.originalPrice && <p className="text-xs text-gray-400 line-through">₹{(product.originalPrice * item.quantity).toLocaleString('en-IN')}</p>}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Order Summary */}
        <div className="space-y-4">
          {savings > 0 && (
            <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
              <span className="text-2xl">🎉</span>
              <div>
                <p className="font-bold text-green-800">You're saving ₹{savings.toLocaleString('en-IN')}!</p>
                <p className="text-green-600 text-sm">Great deal on your cart items</p>
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm sticky top-28">
            <h2 className="text-xl font-black font-display text-gray-900 mb-5">Order Summary</h2>
            <div className="space-y-3 text-sm mb-5 pb-5 border-b border-gray-100">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal ({count} items)</span>
                <span className="font-semibold">₹{total.toLocaleString('en-IN')}</span>
              </div>
              {savings > 0 && (
                <div className="flex justify-between text-green-600 font-semibold">
                  <span>Discount</span>
                  <span>-₹{savings.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>Delivery</span>
                <span className="text-green-600 font-semibold">{total >= 999 ? 'FREE' : '₹49'}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Platform Fee</span>
                <span className="font-semibold">₹3</span>
              </div>
            </div>
            <div className="flex justify-between items-center mb-6">
              <span className="text-lg font-black font-display text-gray-900">Total Amount</span>
              <span className="text-2xl font-black font-display text-gray-900">
                ₹{(total + (total >= 999 ? 0 : 49) + 3).toLocaleString('en-IN')}
              </span>
            </div>
            {savings > 0 && <p className="text-green-600 font-bold text-sm text-center mb-4">You save ₹{savings.toLocaleString('en-IN')} on this order!</p>}
            <button onClick={() => token ? navigate('/checkout') : navigate('/login')}
              className="w-full btn-primary text-lg py-4 rounded-2xl font-black shadow-xl shadow-orange-200">
              Proceed to Checkout →
            </button>
            <div className="flex items-center justify-center gap-2 mt-4 text-xs text-gray-400">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd"/></svg>
              Safe and secure checkout
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
