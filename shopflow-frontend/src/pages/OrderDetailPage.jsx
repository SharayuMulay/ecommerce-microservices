import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { cancelOrder } from '../store/slices/orderSlice'
import { useOrderTracking } from '../hooks/useOrderTracking'
import { MOCK_PRODUCTS } from '../utils/mockData'

const STEPS = [
  { key:'PENDING',   label:'Order Placed', icon:'📋', desc:'Your order has been received' },
  { key:'CONFIRMED', label:'Confirmed',    icon:'✅', desc:'Payment confirmed, preparing order' },
  { key:'SHIPPED',   label:'Shipped',      icon:'🚚', desc:'Your order is on the way' },
  { key:'DELIVERED', label:'Delivered',    icon:'🏠', desc:'Delivered successfully' },
]
const ORDER_RANK = ['PENDING','INVENTORY_CHECKING','INVENTORY_RESERVED','PAYMENT_PROCESSING','CONFIRMED','SHIPPED','DELIVERED']

// Confirm dialog component
function CancelDialog({ order, onConfirm, onClose, loading }) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="text-center mb-6">
          <div className="text-6xl mb-3">😢</div>
          <h3 className="text-2xl font-black font-display text-gray-900 mb-2">Cancel Order?</h3>
          <p className="text-gray-500 text-sm leading-relaxed">
            Are you sure you want to cancel <span className="font-bold text-gray-800">Order #{order.id.substring(0,8).toUpperCase()}</span>?
          </p>
          <div className="mt-3 bg-orange-50 rounded-2xl p-3 text-sm text-left space-y-1.5">
            {order.items?.slice(0,2).map((item,i) => (
              <div key={i} className="flex justify-between text-gray-700">
                <span className="truncate mr-2">{item.productName}</span>
                <span className="font-bold flex-shrink-0">×{item.quantity}</span>
              </div>
            ))}
            <div className="flex justify-between font-black text-gray-900 pt-1 border-t border-orange-100">
              <span>Total Refund</span>
              <span className="text-green-600">₹{Number(order.totalAmount).toLocaleString('en-IN')}</span>
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-3">Refund will be processed within 3-5 business days.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 border-2 border-gray-200 text-gray-600 font-bold rounded-2xl hover:bg-gray-50 transition-colors">
            Keep Order
          </button>
          <button onClick={onConfirm} disabled={loading}
            className="flex-1 py-3 bg-red-500 hover:bg-red-600 text-white font-black rounded-2xl transition-colors shadow-lg shadow-red-200 disabled:opacity-60">
            {loading ? '⏳ Cancelling…' : 'Yes, Cancel'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function OrderDetailPage() {
  const { id }     = useParams()
  const dispatch   = useDispatch()
  const { token }  = useSelector(s => s.auth)
  const { orders, cancelling } = useSelector(s => s.order)
  const [showCancelDialog, setShowCancelDialog] = useState(false)

  const order = orders.find(o => o.id === id)
  const { status: liveStatus, history, connected } = useOrderTracking(id, token)
  const status = liveStatus || order?.status || 'CONFIRMED'
  const rank   = ORDER_RANK.indexOf(status)

  const canCancel = ['PENDING','INVENTORY_CHECKING','INVENTORY_RESERVED','PAYMENT_PROCESSING','CONFIRMED'].includes(status)

  const handleCancel = async () => {
    await dispatch(cancelOrder(id))
    setShowCancelDialog(false)
  }

  if (!order) return (
    <div className="text-center py-24 max-w-md mx-auto px-4">
      <div className="text-7xl mb-6">😕</div>
      <h2 className="text-2xl font-black font-display text-gray-700 mb-2">Order not found</h2>
      <p className="text-gray-400 mb-6">This order may not exist or belong to your account.</p>
      <Link to="/orders" className="btn-primary inline-block px-8 py-3">Back to Orders</Link>
    </div>
  )

  return (
    <>
      {showCancelDialog && (
        <CancelDialog
          order={order}
          onConfirm={handleCancel}
          onClose={() => setShowCancelDialog(false)}
          loading={cancelling}
        />
      )}

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <Link to="/orders" className="inline-flex items-center gap-2 text-gray-500 hover:text-orange-500 mb-6 font-semibold text-sm transition-colors">
          ← Back to Orders
        </Link>

        {/* Header */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 mb-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black font-display text-gray-900">Order #{order.id.substring(0,12).toUpperCase()}</h1>
              <p className="text-gray-500 text-sm mt-1">Placed on {new Date(order.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}</p>
              {order.paymentId && <p className="text-xs text-gray-400 mt-0.5">Payment: {order.paymentId}</p>}
            </div>
            <div className="flex flex-col items-start sm:items-end gap-2">
              <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold ${
                status==='DELIVERED'?'bg-green-100 text-green-700':
                status==='CANCELLED'?'bg-red-100 text-red-700':
                status==='SHIPPED'  ?'bg-indigo-100 text-indigo-700':
                                     'bg-orange-100 text-orange-700'}`}>
                {status==='DELIVERED'?'🏠':status==='SHIPPED'?'🚚':status==='CANCELLED'?'❌':'✅'}
                {status.replace(/_/g,' ')}
              </span>
              {connected && (
                <span className="flex items-center gap-1.5 text-xs text-green-600 font-semibold">
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"/>Live tracking
                </span>
              )}
            </div>
          </div>

          {/* Cancelled banner */}
          {status === 'CANCELLED' && (
            <div className="mt-4 bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3">
              <span className="text-2xl">❌</span>
              <div>
                <p className="font-bold text-red-800">Order Cancelled</p>
                <p className="text-sm text-red-600 mt-0.5">Your refund of <span className="font-bold">₹{Number(order.totalAmount).toLocaleString('en-IN')}</span> will be credited within 3-5 business days.</p>
              </div>
            </div>
          )}
        </div>

        {/* Progress tracker */}
        {status !== 'CANCELLED' && (
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 mb-5">
            <h2 className="font-black font-display text-gray-900 mb-6">Order Progress</h2>
            <div className="relative">
              <div className="absolute left-6 top-6 bottom-6 w-0.5 bg-gray-100 z-0"/>
              <div className="absolute left-6 top-6 w-0.5 bg-orange-500 z-0 transition-all duration-700"
                style={{height:`${Math.min(95,(rank/(ORDER_RANK.length-1))*100)}%`}}/>
              <div className="space-y-6 relative z-10">
                {STEPS.map((step) => {
                  const sRank = ORDER_RANK.indexOf(step.key)
                  const done  = rank >= sRank
                  const curr  = rank === sRank
                  return (
                    <div key={step.key} className="flex items-start gap-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl flex-shrink-0 border-2 transition-all shadow-sm ${
                        done ? 'bg-orange-500 border-orange-500 shadow-orange-200' :
                        curr ? 'bg-orange-50 border-orange-300 animate-pulse' :
                               'bg-white border-gray-200'}`}>
                        {step.icon}
                      </div>
                      <div className={`pt-2.5 ${done?'opacity-100':'opacity-35'}`}>
                        <p className={`font-bold text-base ${done?'text-gray-900':'text-gray-400'}`}>{step.label}</p>
                        <p className="text-sm text-gray-500">{step.desc}</p>
                        {curr && !done && <p className="text-xs text-orange-500 font-bold mt-1">● In progress…</p>}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* Live updates */}
        {history.length > 0 && (
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 mb-5">
            <h2 className="font-black font-display text-gray-900 mb-4">⚡ Live Updates</h2>
            <div className="space-y-2">
              {[...history].reverse().map((h,i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div className="flex items-center gap-3">
                    <span className="w-2 h-2 bg-orange-500 rounded-full"/>
                    <span className="font-semibold text-gray-700 text-sm">{h.status.replace(/_/g,' ')}</span>
                  </div>
                  <span className="text-xs text-gray-400">{new Date(h.time).toLocaleTimeString('en-IN')}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tracking number */}
        {order.trackingNumber && (
          <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-5 mb-5 flex items-center justify-between">
            <div>
              <p className="text-indigo-600 font-semibold text-sm mb-0.5">Tracking Number</p>
              <p className="text-indigo-900 font-black text-2xl font-display">{order.trackingNumber}</p>
            </div>
            <button className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition-colors shadow-md">
              Track →
            </button>
          </div>
        )}

        {/* Order Items */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 mb-5">
          <h2 className="font-black font-display text-gray-900 mb-4">Order Items</h2>
          <div className="space-y-4">
            {order.items?.map((item, i) => {
              const product = MOCK_PRODUCTS.find(p => p.id === item.productId)
              return (
                <div key={i} className="flex items-center gap-4 py-3 border-b border-gray-50 last:border-0">
                  <div className="w-16 h-16 bg-gray-50 rounded-xl overflow-hidden flex-shrink-0 border border-gray-100">
                    {product?.imageUrl
                      ? <img src={product.imageUrl} alt={item.productName} className="w-full h-full object-cover"
                          onError={e => e.target.src='https://ui-avatars.com/api/?name=P&size=64&background=f3f4f6'}/>
                      : <div className="w-full h-full flex items-center justify-center text-2xl bg-orange-50">📦</div>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-900 truncate">{item.productName}</p>
                    <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                    <p className="text-sm font-bold text-orange-500">₹{Number(item.price).toLocaleString('en-IN')} each</p>
                  </div>
                  <p className="font-black text-gray-900 font-display text-lg flex-shrink-0">
                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                  </p>
                </div>
              )
            })}
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
            <div className="flex justify-between text-sm text-gray-500"><span>Subtotal</span><span className="font-semibold text-gray-700">₹{Number(order.totalAmount).toLocaleString('en-IN')}</span></div>
            <div className="flex justify-between text-sm text-green-600 font-semibold"><span>Delivery</span><span>FREE</span></div>
            <div className="flex justify-between text-sm text-gray-500"><span>Platform Fee</span><span className="font-semibold text-gray-700">₹3</span></div>
            <div className="flex justify-between font-black text-gray-900 text-lg pt-2 border-t border-gray-100">
              <span>Total Paid</span>
              <span className="text-orange-600 font-display">₹{(Number(order.totalAmount)+3).toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Shipping + Payment */}
        <div className="grid sm:grid-cols-2 gap-5 mb-5">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
            <h3 className="font-black font-display text-gray-900 mb-3">📍 Delivery Address</h3>
            <p className="text-gray-600 text-sm leading-relaxed">{order.shippingAddress}</p>
          </div>
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
            <h3 className="font-black font-display text-gray-900 mb-3">💳 Payment</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Payment ID</span><span className="font-bold text-gray-800 text-xs break-all">{order.paymentId || 'N/A'}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Status</span><span className="font-bold text-green-600">Paid ✓</span></div>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-3">
          {status === 'DELIVERED' && (
            <button className="flex-1 btn-primary py-3 rounded-2xl font-bold">⭐ Rate this Order</button>
          )}
          {canCancel && (
            <button onClick={() => setShowCancelDialog(true)}
              className="flex-1 py-3 bg-red-50 hover:bg-red-100 border-2 border-red-400 text-red-600 font-black rounded-2xl transition-all hover:shadow-md">
              ❌ Cancel Order
            </button>
          )}
          <button className="flex-1 py-3 border-2 border-gray-200 text-gray-600 hover:bg-gray-50 font-bold rounded-2xl transition-colors">
            📄 Download Invoice
          </button>
          <Link to="/products" className="flex-1 btn-dark py-3 rounded-2xl font-bold text-center">
            🛍️ Shop Again
          </Link>
        </div>

        {/* Already shipped notice */}
        {status === 'SHIPPED' && (
          <div className="mt-4 bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-700">
            <span className="font-bold">Order already shipped.</span> You can return it after delivery within 30 days.
          </div>
        )}
      </div>
    </>
  )
}
