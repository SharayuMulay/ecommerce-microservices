import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchOrders } from '../store/slices/orderSlice'
import { useState } from 'react'

const STATUS_CFG = {
  PENDING:            { label:'Pending',           color:'bg-yellow-100 text-yellow-700',  icon:'⏳', step:0 },
  INVENTORY_CHECKING: { label:'Processing',         color:'bg-blue-100 text-blue-700',      icon:'🔄', step:1 },
  INVENTORY_RESERVED: { label:'Inventory Reserved', color:'bg-blue-100 text-blue-700',      icon:'📦', step:1 },
  PAYMENT_PROCESSING: { label:'Payment Processing', color:'bg-purple-100 text-purple-700',  icon:'💳', step:1 },
  CONFIRMED:          { label:'Confirmed',          color:'bg-green-100 text-green-700',    icon:'✅', step:1 },
  SHIPPED:            { label:'Shipped',            color:'bg-indigo-100 text-indigo-700',  icon:'🚚', step:2 },
  DELIVERED:          { label:'Delivered',          color:'bg-green-100 text-green-700',    icon:'🏠', step:3 },
  CANCELLED:          { label:'Cancelled',          color:'bg-red-100 text-red-700',        icon:'❌', step:-1 },
  REFUNDED:           { label:'Refunded',           color:'bg-gray-100 text-gray-600',      icon:'↩️', step:-1 },
}

export default function OrdersPage() {
  const dispatch = useDispatch()
  const { orders, isLoading } = useSelector(s => s.order)
  const [filter, setFilter] = useState('all')

  useEffect(() => { dispatch(fetchOrders()) }, [dispatch])

  const filtered = filter === 'all' ? orders : orders.filter(o => {
    const cfg = STATUS_CFG[o.status]
    if (filter === 'active')    return cfg && cfg.step >= 0 && cfg.step < 3
    if (filter === 'delivered') return o.status === 'DELIVERED'
    if (filter === 'cancelled') return o.status === 'CANCELLED'
    return true
  })

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-black font-display text-gray-900">My Orders</h1>
        <p className="text-gray-500 mt-1">{orders.length} total orders</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 bg-white rounded-2xl border border-gray-100 p-2 shadow-sm w-fit">
        {[['all','All'],['active','Active'],['delivered','Delivered'],['cancelled','Cancelled']].map(([val, label]) => (
          <button key={val} onClick={() => setFilter(val)}
            className={`px-5 py-2 rounded-xl text-sm font-bold transition-all ${filter===val ? 'bg-orange-500 text-white shadow-md' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}>
            {label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => (
            <div key={i} className="bg-white rounded-2xl border p-6 animate-pulse">
              <div className="flex gap-4">
                <div className="w-20 h-20 bg-gray-200 rounded-xl skeleton"/>
                <div className="flex-1 space-y-3">
                  <div className="h-5 bg-gray-200 rounded skeleton w-1/3"/>
                  <div className="h-4 bg-gray-200 rounded skeleton w-1/2"/>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
          <div className="text-7xl mb-4">📦</div>
          <h3 className="text-2xl font-black font-display text-gray-700 mb-2">No orders yet</h3>
          <p className="text-gray-400 mb-6">Start shopping to see your orders here</p>
          <Link to="/products" className="btn-primary inline-block px-8 py-3">Browse Products →</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(order => {
            const cfg = STATUS_CFG[order.status] || STATUS_CFG.PENDING
            return (
              <div key={order.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50 bg-gray-50/60">
                  <div className="flex flex-wrap items-center gap-6 text-sm">
                    <div>
                      <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Order ID</p>
                      <p className="font-black text-gray-900">#{order.id.substring(0,12).toUpperCase()}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Placed On</p>
                      <p className="font-semibold text-gray-700">{new Date(order.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Amount</p>
                      <p className="font-black text-gray-900 font-display">₹{Number(order.totalAmount).toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold flex-shrink-0 ${cfg.color}`}>
                    {cfg.icon} {cfg.label}
                  </span>
                </div>

                {/* Items preview */}
                <div className="px-6 py-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl flex items-center justify-center text-3xl flex-shrink-0">📦</div>
                    <div>
                      <p className="font-bold text-gray-900">{order.items?.[0]?.productName || 'Product'}</p>
                      {order.items?.length > 1 && (
                        <p className="text-sm text-gray-400">+{order.items.length - 1} more item{order.items.length > 2 ? 's' : ''}</p>
                      )}
                      <p className="text-xs text-gray-400 mt-0.5">Qty: {order.items?.[0]?.quantity || 1}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    {order.status === 'DELIVERED' && (
                      <button className="px-3 py-1.5 text-xs font-bold text-orange-500 border-2 border-orange-400 rounded-xl hover:bg-orange-50 transition-colors">Rate ⭐</button>
                    )}
                    <Link to={`/orders/${order.id}`}
                      className="px-4 py-1.5 text-xs font-bold bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors">
                      Details →
                    </Link>
                  </div>
                </div>

                {/* Progress bar for active orders */}
                {cfg.step >= 0 && cfg.step < 3 && (
                  <div className="px-6 pb-4">
                    <div className="flex items-center">
                      {['Placed','Confirmed','Shipped','Delivered'].map((s, i) => (
                        <div key={s} className="flex items-center flex-1 last:flex-none">
                          <div className={`flex flex-col items-center gap-1 ${i <= cfg.step ? 'text-orange-500' : 'text-gray-300'}`}>
                            <div className={`w-3 h-3 rounded-full border-2 ${i <= cfg.step ? 'bg-orange-500 border-orange-500' : 'bg-white border-gray-300'}`}/>
                            <span className="text-xs font-semibold hidden sm:block">{s}</span>
                          </div>
                          {i < 3 && <div className={`h-0.5 flex-1 mx-1 mb-4 ${i < cfg.step ? 'bg-orange-500' : 'bg-gray-200'}`}/>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
