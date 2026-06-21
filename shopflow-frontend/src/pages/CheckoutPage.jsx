import { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { placeOrder } from '../store/slices/orderSlice'
import { clearCart, selectCartTotal } from '../store/slices/cartSlice'
import { initiateRazorpayPayment } from '../services/razorpay'
import toast from 'react-hot-toast'

const STEPS = ['Address', 'Payment', 'Review & Pay']

export default function CheckoutPage() {
  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const items     = useSelector(s => s.cart.items)
  const total     = useSelector(selectCartTotal)
  const { user }  = useSelector(s => s.auth)
  const { isLoading } = useSelector(s => s.order)

  const [step,    setStep]    = useState(0)
  const [paying,  setPaying]  = useState(false)
  const [addr,    setAddr]    = useState({ name:'', phone:'', flat:'', area:'', city:'', state:'', pin:'' })
  const [payment, setPayment] = useState('razorpay')

  const delivery   = total >= 999 ? 0 : 49
  const grandTotal = total + delivery + 3
  const addrValid  = addr.name && addr.phone && addr.flat && addr.city && addr.state && addr.pin
  const f = k => e => setAddr(p => ({...p, [k]: e.target.value}))

  const handlePlaceOrder = async () => {
    const shippingAddress = `${addr.name}, ${addr.flat}${addr.area?', '+addr.area:''}, ${addr.city}, ${addr.state} - ${addr.pin}`

    if (payment === 'razorpay') {
      setPaying(true)
      initiateRazorpayPayment({
        amount:     grandTotal,
        orderId:    'ord-' + Date.now(),
        userEmail:  user?.email || '',
        userName:   addr.name,
        userPhone:  addr.phone,
        onSuccess: async (paymentData) => {
          toast.success('Payment successful! 🎉 ID: ' + paymentData.paymentId.substring(0,16))
          const res = await dispatch(placeOrder({
            items: items.map(i => ({ productId:i.productId, productName:i.productName, quantity:i.quantity, price:i.price })),
            shippingAddress,
            paymentId: paymentData.paymentId,
          }))
          setPaying(false)
          if (placeOrder.fulfilled.match(res)) {
            dispatch(clearCart())
            navigate(`/orders/${res.payload.id}`)
          }
        },
        onFailure: (msg) => {
          setPaying(false)
          toast.error(msg)
        }
      })
    } else {
      // COD
      const res = await dispatch(placeOrder({
        items: items.map(i => ({ productId:i.productId, productName:i.productName, quantity:i.quantity, price:i.price })),
        shippingAddress,
        paymentId: 'cod-' + Date.now(),
      }))
      if (placeOrder.fulfilled.match(res)) {
        dispatch(clearCart())
        navigate(`/orders/${res.payload.id}`)
      }
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-3xl font-black font-display text-gray-900 mb-8">Checkout</h1>

      {/* Stepper */}
      <div className="flex items-center justify-center mb-10">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center">
            <div className="flex items-center gap-2">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-sm border-2 transition-all ${
                i < step  ? 'bg-orange-500 border-orange-500 text-white' :
                i === step? 'border-orange-500 text-orange-500 bg-orange-50' :
                            'border-gray-200 text-gray-400 bg-white'}`}>
                {i < step ? '✓' : i + 1}
              </div>
              <span className={`font-bold text-sm hidden sm:block ${i===step?'text-orange-500':i<step?'text-gray-700':'text-gray-400'}`}>{s}</span>
            </div>
            {i < STEPS.length-1 && <div className={`w-12 sm:w-20 h-0.5 mx-2 transition-all ${i<step?'bg-orange-500':'bg-gray-200'}`}/>}
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">

          {/* Step 0 – Address */}
          {step === 0 && (
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8">
              <h2 className="text-2xl font-black font-display mb-6">Delivery Address</h2>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-bold text-gray-700 mb-1.5">Full Name *</label>
                  <input className="input-field" placeholder="John Doe" value={addr.name} onChange={f('name')}/></div>
                <div><label className="block text-sm font-bold text-gray-700 mb-1.5">Phone *</label>
                  <input className="input-field" placeholder="9876543210" value={addr.phone} onChange={f('phone')} maxLength={10}/></div>
                <div className="col-span-2"><label className="block text-sm font-bold text-gray-700 mb-1.5">Flat / House / Building *</label>
                  <input className="input-field" placeholder="Flat 4B, Sunshine Apartments" value={addr.flat} onChange={f('flat')}/></div>
                <div className="col-span-2"><label className="block text-sm font-bold text-gray-700 mb-1.5">Area / Street / Locality</label>
                  <input className="input-field" placeholder="MG Road, Sector 14" value={addr.area} onChange={f('area')}/></div>
                <div><label className="block text-sm font-bold text-gray-700 mb-1.5">City *</label>
                  <input className="input-field" placeholder="Mumbai" value={addr.city} onChange={f('city')}/></div>
                <div><label className="block text-sm font-bold text-gray-700 mb-1.5">Pincode *</label>
                  <input className="input-field" placeholder="400001" value={addr.pin} onChange={f('pin')} maxLength={6}/></div>
                <div className="col-span-2"><label className="block text-sm font-bold text-gray-700 mb-1.5">State *</label>
                  <select className="input-field" value={addr.state} onChange={f('state')}>
                    <option value="">Select State</option>
                    {['Andhra Pradesh','Assam','Bihar','Delhi','Goa','Gujarat','Haryana','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Punjab','Rajasthan','Tamil Nadu','Telangana','Uttar Pradesh','West Bengal'].map(s=><option key={s}>{s}</option>)}
                  </select></div>
              </div>
              <button onClick={() => setStep(1)} disabled={!addrValid}
                className="w-full btn-primary py-4 rounded-2xl font-black text-lg mt-6 shadow-xl shadow-orange-200 disabled:opacity-50">
                Continue to Payment →
              </button>
            </div>
          )}

          {/* Step 1 – Payment */}
          {step === 1 && (
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8">
              <h2 className="text-2xl font-black font-display mb-2">Payment Method</h2>
              <p className="text-gray-400 text-sm mb-6">All transactions are secure and encrypted 🔒</p>

              <div className="space-y-3">
                {/* Razorpay — GPay/UPI/Card */}
                <label className={`flex items-start gap-4 p-5 rounded-2xl border-2 cursor-pointer transition-all ${payment==='razorpay'?'border-orange-500 bg-orange-50':'border-gray-200 hover:border-orange-300'}`}>
                  <input type="radio" name="pay" value="razorpay" checked={payment==='razorpay'} onChange={e=>setPayment(e.target.value)} className="accent-orange-500 w-4 h-4 mt-1 flex-shrink-0"/>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-black text-gray-900">Pay via Razorpay</span>
                      <span className="text-xs bg-green-100 text-green-700 font-bold px-2 py-0.5 rounded-full">Recommended</span>
                    </div>
                    <p className="text-sm text-gray-500 mb-3">GPay · PhonePe · Paytm · UPI · Credit/Debit Card · Net Banking · EMI</p>
                    {/* Payment logos */}
                    <div className="flex flex-wrap gap-2">
                      {[
                        { name:'GPay',    bg:'bg-white',     border:'border-gray-200', emoji:'🟢' },
                        { name:'PhonePe', bg:'bg-purple-50', border:'border-purple-200',emoji:'💜' },
                        { name:'Paytm',   bg:'bg-blue-50',   border:'border-blue-200',  emoji:'💙' },
                        { name:'UPI',     bg:'bg-orange-50', border:'border-orange-200',emoji:'🟠' },
                        { name:'Visa',    bg:'bg-white',     border:'border-gray-200',  emoji:'💳' },
                        { name:'RuPay',   bg:'bg-green-50',  border:'border-green-200', emoji:'🇮🇳' },
                      ].map(p => (
                        <div key={p.name} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border ${p.bg} ${p.border} text-xs font-bold text-gray-700`}>
                          <span>{p.emoji}</span>{p.name}
                        </div>
                      ))}
                    </div>
                  </div>
                  {payment==='razorpay' && <span className="text-orange-500 font-black flex-shrink-0">✓</span>}
                </label>

                {/* COD */}
                <label className={`flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all ${payment==='cod'?'border-orange-500 bg-orange-50':'border-gray-200 hover:border-orange-300'}`}>
                  <input type="radio" name="pay" value="cod" checked={payment==='cod'} onChange={e=>setPayment(e.target.value)} className="accent-orange-500 w-4 h-4 flex-shrink-0"/>
                  <span className="text-2xl">💵</span>
                  <div className="flex-1">
                    <p className="font-bold text-gray-900">Cash on Delivery</p>
                    <p className="text-xs text-gray-500">Pay ₹{grandTotal.toLocaleString('en-IN')} when your order arrives</p>
                  </div>
                  {payment==='cod' && <span className="text-orange-500 font-black">✓</span>}
                </label>
              </div>

              {/* Test mode notice */}
              {payment === 'razorpay' && (
                <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex gap-3">
                  <span className="text-xl flex-shrink-0">🧪</span>
                  <div className="text-sm">
                    <p className="font-bold text-amber-800">Test Mode Active</p>
                    <p className="text-amber-700 mt-0.5">Use card <span className="font-mono font-bold">4111 1111 1111 1111</span>, any future expiry, any CVV. Or use any UPI test ID.</p>
                  </div>
                </div>
              )}

              <div className="flex gap-4 mt-6">
                <button onClick={() => setStep(0)} className="flex-1 btn-ghost py-4 rounded-2xl font-bold">← Back</button>
                <button onClick={() => setStep(2)} className="flex-1 btn-primary py-4 rounded-2xl font-black shadow-xl shadow-orange-200">Review Order →</button>
              </div>
            </div>
          )}

          {/* Step 2 – Review */}
          {step === 2 && (
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8">
              <h2 className="text-2xl font-black font-display mb-6">Review & Pay</h2>

              <div className="bg-gray-50 rounded-2xl p-4 mb-5 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Delivering to</span><span className="font-bold text-gray-900 text-right max-w-60">{addr.name}, {addr.city} - {addr.pin}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Payment</span>
                  <span className="font-bold text-gray-900">{payment==='razorpay'?'Razorpay (GPay/UPI/Card)':'Cash on Delivery'}</span></div>
              </div>

              <div className="space-y-3 mb-6 max-h-56 overflow-y-auto pr-1">
                {items.map(item => (
                  <div key={item.productId} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                    <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center text-xl flex-shrink-0">📦</div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-900 text-sm truncate">{item.productName}</p>
                      <p className="text-xs text-gray-400">Qty: {item.quantity} × ₹{Number(item.price).toLocaleString('en-IN')}</p>
                    </div>
                    <p className="font-black text-gray-900 flex-shrink-0">₹{(item.price*item.quantity).toLocaleString('en-IN')}</p>
                  </div>
                ))}
              </div>

              <div className="flex gap-4">
                <button onClick={() => setStep(1)} className="flex-1 btn-ghost py-4 rounded-2xl font-bold">← Back</button>
                <button onClick={handlePlaceOrder} disabled={isLoading || paying}
                  className="flex-1 btn-primary py-4 rounded-2xl font-black text-base shadow-xl shadow-orange-200 disabled:opacity-70">
                  {paying || isLoading
                    ? <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                        </svg>
                        {payment==='razorpay'?'Opening Payment…':'Placing Order…'}
                      </span>
                    : payment==='razorpay'
                      ? `🔐 Pay ₹${grandTotal.toLocaleString('en-IN')} via Razorpay`
                      : `📦 Place COD Order — ₹${grandTotal.toLocaleString('en-IN')}`
                  }
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Order summary sidebar */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 h-fit sticky top-28">
          <h3 className="text-lg font-black font-display text-gray-900 mb-4">Price Details</h3>
          <div className="space-y-2.5 text-sm pb-4 border-b border-gray-100 mb-4 max-h-52 overflow-y-auto">
            {items.map(i => (
              <div key={i.productId} className="flex justify-between text-gray-600">
                <span className="truncate mr-2">{i.productName.substring(0,20)}{i.productName.length>20?'…':''} ×{i.quantity}</span>
                <span className="font-semibold flex-shrink-0">₹{(i.price*i.quantity).toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
          <div className="space-y-2 text-sm mb-4">
            <div className="flex justify-between text-gray-600"><span>Subtotal</span><span className="font-semibold">₹{total.toLocaleString('en-IN')}</span></div>
            <div className="flex justify-between text-green-600 font-semibold"><span>Delivery</span><span>{delivery===0?'FREE':'₹'+delivery}</span></div>
            <div className="flex justify-between text-gray-600"><span>Platform Fee</span><span className="font-semibold">₹3</span></div>
          </div>
          <div className="flex justify-between font-black text-gray-900 text-xl border-t pt-4 mb-5">
            <span>Total</span>
            <span className="text-orange-600 font-display">₹{grandTotal.toLocaleString('en-IN')}</span>
          </div>
          <div className="space-y-2">
            {['🔒 100% Secure Payments','🚚 Fast Delivery','↩️ Easy 30-day Returns'].map(b => (
              <div key={b} className="text-xs text-gray-500 font-medium">{b}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
