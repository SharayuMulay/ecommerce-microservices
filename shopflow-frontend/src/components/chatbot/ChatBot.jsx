import { useState, useRef, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { MOCK_PRODUCTS } from '../../utils/mockData'
import { addToCart } from '../../store/slices/cartSlice'
import { cancelOrder } from '../../store/slices/orderSlice'
import toast from 'react-hot-toast'

const FAQS = {
  'return':   'Our return policy allows returns within 30 days of delivery for a full refund. Go to My Orders → Select Order → Return Item. Refund processed in 3-5 business days. 🔄',
  'refund':   'Refunds are credited within 3-5 business days to your original payment method after we receive the returned item. 💰',
  'delivery': 'Standard delivery takes 3-5 business days. Express delivery (1-2 days) is ₹99 extra at checkout. Orders above ₹999 get FREE standard delivery! 🚚',
  'payment':  'We accept GPay, PhonePe, Paytm, UPI, Credit/Debit Cards, Net Banking via Razorpay — all 256-bit SSL secured. COD also available! 💳',
  'cancel':   'You can cancel any order before it is shipped. Go to My Orders → Select Order → Cancel Order. For shipped orders, use the return process after delivery.',
  'track':    'Track your order in My Orders section. Once shipped, you will get a tracking number via email. Or just ask me "track my order"! 📦',
  'warranty': 'Electronics come with manufacturer warranty (1 year for phones/laptops). Check product page for exact terms. 🛡️',
  'cod':      'Yes! Cash on Delivery is available for orders up to ₹10,000 across most pin codes in India. 💵',
  'exchange': 'Exchange available for fashion and footwear within 15 days of delivery. Size exchange is free! 👟',
  'invoice':  'Your invoice is in My Orders → Order Details → Download Invoice. 📄',
  'otp':      'For Razorpay test payments, use OTP 1234. Card: 4111 1111 1111 1111, Expiry: 12/30, CVV: 123. 🧪',
}

const GREETINGS = ['hello','hi','hey','namaste','hii','helo','sup','good morning','good evening']
const THANKS    = ['thank','thanks','thx','ok thanks','great','awesome','perfect','nice','cool']

const getBotResponse = (input, orders, user, dispatch, navigate) => {
  const msg = input.toLowerCase().trim()

  // Greeting
  if (GREETINGS.some(g => msg.includes(g))) {
    return {
      text: `👋 Hello${user ? ' ' + user.fullName?.split(' ')[0] : ''}! I am ShopFlow AI.\n\nI can help you with:\n🛍️ Product recommendations\n📦 Order tracking & cancellation\n🔄 Returns, refunds & FAQs\n⚖️ Product comparisons\n\nWhat can I help you with?`,
      type: 'text',
      suggestions: ['Best phones under ₹50000', 'Track my order', 'Cancel my order', 'Return policy']
    }
  }

  // Thanks
  if (THANKS.some(t => msg.includes(t))) {
    return { text: "You are welcome! 😊 Anything else I can help you with?", type: 'text' }
  }

  // ── CANCEL ORDER ──────────────────────────────────────────
  if (msg.includes('cancel')) {
    if (!user) return { text: "Please login first to cancel an order. 👉", type: 'text', action: { label:'Login', link:'/login' } }
    if (!orders || orders.length === 0) return { text: "You don't have any orders to cancel. 😊", type: 'text' }

    const cancellable = orders.filter(o => ['PENDING','INVENTORY_CHECKING','INVENTORY_RESERVED','PAYMENT_PROCESSING','CONFIRMED'].includes(o.status))

    if (cancellable.length === 0) {
      const shipped = orders.filter(o => o.status === 'SHIPPED')
      if (shipped.length > 0) return { text: "Your recent orders have already been shipped and cannot be cancelled. You can return them after delivery within 30 days. 📦\n\nWould you like help with a return?", type: 'text', suggestions: ['Return policy', 'How to return an order'] }
      return { text: "No cancellable orders found. Orders can only be cancelled before shipping.", type: 'text' }
    }

    return {
      text: `You have ${cancellable.length} cancellable order${cancellable.length>1?'s':''}. Tap an order to cancel it:`,
      type: 'cancel_orders',
      orders: cancellable
    }
  }

  // ── ORDER TRACKING ────────────────────────────────────────
  if (msg.includes('track') || msg.includes('my order') || msg.includes('where is') || (msg.includes('order') && msg.includes('status'))) {
    if (!user) return { text: "Please login to track your orders. 👉", type: 'text', action: { label:'Login', link:'/login' } }
    if (!orders || orders.length === 0) return { text: "You don't have any orders yet. Start shopping! 🛍️", type: 'text', action: { label:'Browse Products', link:'/products' } }
    const latest = orders[0]
    const statusIcon = { CONFIRMED:'✅', SHIPPED:'🚚', DELIVERED:'🏠', CANCELLED:'❌', PENDING:'⏳', PAYMENT_PROCESSING:'💳' }
    return {
      text: `Here are your recent orders:`,
      type: 'order',
      orderId: latest.id,
      orders: orders.slice(0, 3)
    }
  }

  // ── PRODUCT COMPARISON ────────────────────────────────────
  if (msg.includes('compare') || msg.includes(' vs ') || msg.includes('versus') || msg.includes('difference between') || msg.includes('which is better') || msg.includes('which one')) {
    const products = MOCK_PRODUCTS.filter(p => {
      const nameWords = p.name.toLowerCase().split(' ')
      return nameWords.some(w => w.length > 3 && msg.includes(w)) || msg.includes(p.brand.toLowerCase())
    }).slice(0, 2)

    if (products.length >= 2) {
      return { type: 'comparison', products: products.slice(0,2), text: `Here is a comparison between **${products[0].name}** and **${products[1].name}**:` }
    }
    return {
      text: "Tell me which two products to compare! For example:",
      type: 'text',
      suggestions: ['Compare iPhone 15 vs Samsung S24', 'Compare Sony WH1000XM5 vs Bose QC45', 'Compare Clean Code vs Pragmatic Programmer']
    }
  }

  // ── PRODUCT SEARCH ────────────────────────────────────────
  const budgetMatch = msg.match(/under\s*[₹rs]?\s*(\d+[k]?)|below\s*[₹rs]?\s*(\d+[k]?)|less than\s*[₹rs]?\s*(\d+[k]?)|upto\s*[₹rs]?\s*(\d+[k]?)/i)
  const budget = budgetMatch
    ? parseInt((budgetMatch[1]||budgetMatch[2]||budgetMatch[3]||budgetMatch[4]||'0').replace(/k/i,'000'))
    : null

  const catMap = {
    'phone':'Electronics','mobile':'Electronics','laptop':'Electronics','macbook':'Electronics',
    'headphone':'Electronics','earphone':'Electronics','earbuds':'Electronics',
    'watch':'Electronics','smartwatch':'Electronics','tablet':'Electronics','ipad':'Electronics',
    'camera':'Electronics','speaker':'Electronics','tv':'Electronics','monitor':'Electronics',
    'shoe':'Fashion','sneaker':'Fashion','shirt':'Fashion','jeans':'Fashion','pants':'Fashion',
    'dress':'Fashion','clothes':'Fashion','fashion':'Fashion','bag':'Fashion','handbag':'Fashion',
    'sunglass':'Fashion','sunglasses':'Fashion',
    'book':'Books','novel':'Books','read':'Books','programming':'Books','coding':'Books',
    'sport':'Sports','cricket':'Sports','football':'Sports','gym':'Sports','fitness':'Sports',
    'yoga':'Sports','dumbbell':'Sports','badminton':'Sports','swimming':'Sports',
    'kitchen':'Home','home':'Home','cooker':'Home','fridge':'Home','fan':'Home',
    'appliance':'Home','iron':'Home','mixer':'Home','cooktop':'Home'
  }

  let category = null
  for (const [kw, cat] of Object.entries(catMap)) {
    if (msg.includes(kw)) { category = cat; break }
  }

  const wantsBest  = msg.includes('best') || msg.includes('top') || msg.includes('recommend') || msg.includes('suggest') || msg.includes('good')
  const wantsCheap = msg.includes('cheap') || msg.includes('budget') || msg.includes('affordable') || msg.includes('low') || msg.includes('inexpensive') || msg.includes('economical')

  if (category || budget || wantsBest || wantsCheap || msg.includes('show') || msg.includes('find') || msg.includes('looking for') || msg.includes('want to buy')) {
    let results = [...MOCK_PRODUCTS]
    if (category) results = results.filter(p => p.category === category)
    if (budget)   results = results.filter(p => p.price <= budget)
    if (wantsBest)  results.sort((a,b) => b.rating - a.rating)
    if (wantsCheap) results.sort((a,b) => a.price - b.price)
    results = results.slice(0, 4)
    if (results.length === 0) return { text: `No products found matching your criteria. Try a different budget or category!`, type: 'text' }
    return {
      text: `Here are ${wantsBest?'top-rated':wantsCheap?'most affordable':'recommended'} ${category||'products'}${budget ? ` under ₹${budget.toLocaleString('en-IN')}`:''}: `,
      type: 'products',
      products: results
    }
  }

  // ── FAQ ───────────────────────────────────────────────────
  for (const [kw, ans] of Object.entries(FAQS)) {
    if (msg.includes(kw)) return { text: ans, type: 'text' }
  }

  // Help menu
  if (msg.includes('help') || msg.includes('what can') || msg.includes('menu') || msg.includes('options')) {
    return {
      text: "Here is what I can do:",
      type: 'text',
      suggestions: ['Best phones under ₹50000','Track my order','Cancel my order','Return policy','Compare iPhone vs Samsung','Is COD available?','Best budget laptops']
    }
  }

  return {
    text: "I did not quite understand that. Try asking me:",
    type: 'text',
    suggestions: ['Best phones under ₹50000','Track my order','Cancel my order','Return policy','Compare products']
  }
}

// ── Sub-components ────────────────────────────────────────────
function Stars({ rating }) {
  return (
    <div className="flex">
      {'★★★★★'.split('').map((s,i) => (
        <span key={i} className={`text-xs ${i<Math.round(rating)?'text-amber-400':'text-gray-200'}`}>★</span>
      ))}
    </div>
  )
}

function ProductMini({ product, onAdd }) {
  const disc = product.originalPrice ? Math.round((1-product.price/product.originalPrice)*100) : 0
  return (
    <div className="flex items-center gap-3 bg-white rounded-xl border border-gray-100 p-3 hover:shadow-md transition-shadow">
      <img src={product.imageUrl} alt={product.name}
        className="w-14 h-14 object-cover rounded-lg flex-shrink-0"
        onError={e => e.target.src='https://ui-avatars.com/api/?name=P&size=56&background=f3f4f6'}/>
      <div className="flex-1 min-w-0">
        <p className="font-bold text-gray-900 text-xs leading-tight truncate">{product.name}</p>
        <p className="text-xs text-orange-500 font-semibold">{product.brand}</p>
        <div className="flex items-center gap-1.5 mt-0.5">
          <span className="font-black text-gray-900 text-sm">₹{Number(product.price).toLocaleString('en-IN')}</span>
          {disc > 0 && <span className="text-xs text-green-600 font-bold">{disc}% off</span>}
        </div>
        <Stars rating={product.rating}/>
      </div>
      <button onClick={() => onAdd(product)}
        className="flex-shrink-0 px-2.5 py-1.5 bg-orange-500 text-white rounded-lg text-xs font-bold hover:bg-orange-600 transition-colors active:scale-95">
        +Cart
      </button>
    </div>
  )
}

function ComparisonCard({ p1, p2 }) {
  const rows = [
    ['Price',   `₹${Number(p1.price).toLocaleString('en-IN')}`,        `₹${Number(p2.price).toLocaleString('en-IN')}`],
    ['Brand',   p1.brand,                                                p2.brand],
    ['Rating',  `${p1.rating} ⭐`,                                       `${p2.rating} ⭐`],
    ['Reviews', (p1.reviewCount||0).toLocaleString(),                    (p2.reviewCount||0).toLocaleString()],
    ['Stock',   `${p1.stockQuantity} units`,                             `${p2.stockQuantity} units`],
    ['Discount',p1.originalPrice?`${Math.round((1-p1.price/p1.originalPrice)*100)}% off`:'No offer', p2.originalPrice?`${Math.round((1-p2.price/p2.originalPrice)*100)}% off`:'No offer'],
  ]
  const betterPrice   = p1.price < p2.price ? 0 : 1
  const betterRating  = p1.rating >= p2.rating ? 0 : 1
  return (
    <div className="mt-2 rounded-2xl overflow-hidden border border-gray-200 text-xs shadow-sm">
      <div className="grid grid-cols-3 bg-gradient-to-r from-orange-500 to-red-500 text-white">
        <div className="p-2.5 font-bold">Feature</div>
        <div className="p-2.5 font-bold border-l border-orange-400 truncate">{p1.name.substring(0,13)}…</div>
        <div className="p-2.5 font-bold border-l border-orange-400 truncate">{p2.name.substring(0,13)}…</div>
      </div>
      {rows.map(([label, v1, v2], i) => (
        <div key={label} className={`grid grid-cols-3 ${i%2===0?'bg-white':'bg-gray-50'}`}>
          <div className="p-2.5 font-semibold text-gray-500">{label}</div>
          <div className={`p-2.5 font-bold border-l border-gray-100 ${(label==='Price'&&betterPrice===0)||(label==='Rating'&&betterRating===0)?'text-green-600':'text-gray-800'}`}>{v1}</div>
          <div className={`p-2.5 font-bold border-l border-gray-100 ${(label==='Price'&&betterPrice===1)||(label==='Rating'&&betterRating===1)?'text-green-600':'text-gray-800'}`}>{v2}</div>
        </div>
      ))}
      <div className="grid grid-cols-3 bg-orange-50">
        <div className="p-2.5 font-bold text-orange-700">Winner</div>
        <div className={`p-2.5 font-black text-xs border-l border-orange-100 ${betterRating===0?'text-orange-600':'text-gray-500'}`}>{betterRating===0?'🏆 Better rated':''}</div>
        <div className={`p-2.5 font-black text-xs border-l border-orange-100 ${betterRating===1?'text-orange-600':'text-gray-500'}`}>{betterRating===1?'🏆 Better rated':''}</div>
      </div>
    </div>
  )
}

function CancelOrderCard({ order, onCancel }) {
  const [confirming, setConfirming] = useState(false)
  if (order.status === 'CANCELLED') {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-xs">
        <p className="font-bold text-red-700">✓ Order #{order.id.substring(0,8).toUpperCase()} already cancelled</p>
      </div>
    )
  }
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-3 shadow-sm">
      <div className="flex justify-between items-start mb-2">
        <div>
          <p className="font-black text-gray-900 text-xs">#{order.id.substring(0,8).toUpperCase()}</p>
          <p className="text-xs text-gray-500">{order.items?.[0]?.productName?.substring(0,22)}</p>
          <p className="font-bold text-orange-500 text-xs">₹{Number(order.totalAmount).toLocaleString('en-IN')}</p>
        </div>
        <span className="text-xs bg-orange-100 text-orange-700 font-bold px-2 py-1 rounded-full">{order.status}</span>
      </div>
      {!confirming ? (
        <button onClick={() => setConfirming(true)}
          className="w-full py-1.5 bg-red-50 border border-red-300 text-red-600 rounded-lg text-xs font-bold hover:bg-red-100 transition-colors">
          Cancel this order
        </button>
      ) : (
        <div className="space-y-2">
          <p className="text-xs text-gray-600 font-medium text-center">Confirm cancellation?</p>
          <div className="flex gap-2">
            <button onClick={() => setConfirming(false)}
              className="flex-1 py-1.5 border border-gray-300 text-gray-600 rounded-lg text-xs font-bold">Keep</button>
            <button onClick={() => onCancel(order.id)}
              className="flex-1 py-1.5 bg-red-500 text-white rounded-lg text-xs font-bold hover:bg-red-600 transition-colors">
              Yes, Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function Message({ msg, onAdd, onNavigate, onCancel }) {
  const isBot = msg.from === 'bot'
  return (
    <div className={`flex gap-2.5 ${isBot?'':'flex-row-reverse'}`}>
      {isBot && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-white text-xs font-black flex-shrink-0 shadow-md mt-1">AI</div>
      )}
      <div className={`max-w-[85%] flex flex-col gap-2 ${isBot?'':'items-end'}`}>
        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${isBot?'bg-white border border-gray-100 text-gray-800 rounded-tl-none':'bg-orange-500 text-white rounded-tr-none'}`}>
          {msg.text.split('\n').map((line, i) => (
            <p key={i} className={line===''?'mt-1':''}>{line.replace(/\*\*(.*?)\*\*/g,'$1')}</p>
          ))}
        </div>

        {/* Products */}
        {msg.type==='products' && msg.products && (
          <div className="w-full space-y-2">
            {msg.products.map(p => <ProductMini key={p.id} product={p} onAdd={onAdd}/>)}
          </div>
        )}

        {/* Comparison */}
        {msg.type==='comparison' && msg.products?.length>=2 && (
          <div className="w-full"><ComparisonCard p1={msg.products[0]} p2={msg.products[1]}/></div>
        )}

        {/* Orders list */}
        {(msg.type==='order') && msg.orders && (
          <div className="w-full space-y-2">
            {msg.orders.map(o => (
              <button key={o.id} onClick={() => onNavigate(`/orders/${o.id}`)}
                className="w-full flex items-center justify-between bg-white border border-gray-100 rounded-xl p-3 hover:border-orange-300 transition-colors text-left shadow-sm">
                <div>
                  <p className="font-black text-gray-900 text-xs">#{o.id.substring(0,8).toUpperCase()}</p>
                  <p className="text-xs text-gray-400">{o.items?.[0]?.productName?.substring(0,20)}</p>
                  <p className="text-xs font-bold text-orange-500">₹{Number(o.totalAmount).toLocaleString('en-IN')}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className={`text-xs font-bold px-2 py-1 rounded-full ${o.status==='DELIVERED'?'bg-green-100 text-green-700':o.status==='SHIPPED'?'bg-indigo-100 text-indigo-700':o.status==='CANCELLED'?'bg-red-100 text-red-700':'bg-orange-100 text-orange-700'}`}>
                    {o.status}
                  </span>
                  <span className="text-xs text-gray-400">View →</span>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Cancel orders */}
        {msg.type==='cancel_orders' && msg.orders && (
          <div className="w-full space-y-2">
            {msg.orders.map(o => (
              <CancelOrderCard key={o.id} order={o} onCancel={onCancel}/>
            ))}
          </div>
        )}

        {/* Action button */}
        {msg.action && (
          <button onClick={() => onNavigate(msg.action.link)}
            className="px-4 py-2 bg-orange-500 text-white rounded-xl text-xs font-bold hover:bg-orange-600 transition-colors self-start">
            {msg.action.label} →
          </button>
        )}

        {/* Suggestions */}
        {msg.suggestions && (
          <div className="flex flex-wrap gap-1.5">
            {msg.suggestions.map(s => (
              <button key={s} onClick={() => onNavigate(null, s)}
                className="px-3 py-1.5 bg-orange-50 text-orange-600 border border-orange-200 rounded-full text-xs font-semibold hover:bg-orange-100 transition-colors">
                {s}
              </button>
            ))}
          </div>
        )}

        <span className="text-xs text-gray-400 px-1">{msg.time}</span>
      </div>
    </div>
  )
}

// ── Main ChatBot ──────────────────────────────────────────────
export default function ChatBot() {
  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const { user }  = useSelector(s => s.auth)
  const { orders } = useSelector(s => s.order)
  const [open,   setOpen]   = useState(false)
  const [input,  setInput]  = useState('')
  const [typing, setTyping] = useState(false)
  const [unread, setUnread] = useState(1)
  const [msgs,   setMsgs]   = useState([{
    id:1, from:'bot', type:'text',
    text:"👋 Hi! I am ShopFlow AI.\n\nHow can I help you today?",
    suggestions:['Best phones under ₹50000','Track my order','Cancel my order','Return policy'],
    time: new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})
  }])
  const bottomRef = useRef(null)
  const inputRef  = useRef(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({behavior:'smooth'}) }, [msgs, typing])
  useEffect(() => { if (open) { setUnread(0); setTimeout(()=>inputRef.current?.focus(),100) } }, [open])

  const addMsg = (msg) => setMsgs(prev => [...prev, msg])
  const time   = () => new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})

  const sendMessage = (text) => {
    const userText = (text || input).trim()
    if (!userText) return
    setInput('')
    addMsg({ id:Date.now(), from:'user', type:'text', text:userText, time:time() })
    setTyping(true)
    setTimeout(() => {
      const response = getBotResponse(userText, orders, user, dispatch, navigate)
      addMsg({ id:Date.now()+1, from:'bot', ...response, time:time() })
      setTyping(false)
      if (!open) setUnread(n=>n+1)
    }, 500 + Math.random()*400)
  }

  const handleAdd = (product) => {
    dispatch(addToCart(product))
    addMsg({ id:Date.now(), from:'bot', type:'text', text:`✅ **${product.name}** added to your cart! 🛒`, time:time() })
  }

  const handleNavigate = (link, suggestion) => {
    if (suggestion) { sendMessage(suggestion); return }
    if (link) { navigate(link); setOpen(false) }
  }

  const handleCancelOrder = async (orderId) => {
    addMsg({ id:Date.now(), from:'bot', type:'text', text:'⏳ Cancelling your order…', time:time() })
    const res = await dispatch(cancelOrder(orderId))
    if (cancelOrder.fulfilled.match(res)) {
      addMsg({ id:Date.now()+1, from:'bot', type:'text',
        text:`✅ Order #${orderId.substring(0,8).toUpperCase()} has been cancelled successfully!\n\nYour refund will be processed within 3-5 business days. 💰`,
        time:time()
      })
    } else {
      addMsg({ id:Date.now()+1, from:'bot', type:'text', text:'❌ Could not cancel the order. Please try from My Orders page.', time:time() })
    }
  }

  return (
    <>
      {open && (
        <div className="fixed bottom-24 right-5 w-96 max-w-[calc(100vw-2rem)] h-[580px] max-h-[82vh] bg-white rounded-3xl shadow-2xl border border-gray-200 flex flex-col z-50 overflow-hidden"
          style={{animation:'chatSlideUp 0.25s ease'}}>

          {/* Header */}
          <div className="bg-gradient-to-r from-orange-500 to-red-500 p-4 flex items-center gap-3 flex-shrink-0">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-black text-white text-sm shadow-inner">AI</div>
            <div className="flex-1">
              <p className="font-black text-white">ShopFlow Assistant</p>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"/>
                <span className="text-white/80 text-xs">Online · Replies instantly</span>
              </div>
            </div>
            <button onClick={()=>setOpen(false)} className="text-white/70 hover:text-white p-1">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {msgs.map(msg => (
              <Message key={msg.id} msg={msg} onAdd={handleAdd} onNavigate={handleNavigate} onCancel={handleCancelOrder}/>
            ))}
            {typing && (
              <div className="flex gap-2.5">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-white text-xs font-black flex-shrink-0">AI</div>
                <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm">
                  <div className="flex gap-1 items-center h-4">
                    {[0,150,300].map(d => <span key={d} className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay:d+'ms'}}/>)}
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef}/>
          </div>

          {/* Quick chips */}
          <div className="px-4 py-2 bg-white border-t border-gray-100 flex-shrink-0">
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
              {['Best deals','Track order','Cancel order','Returns','Compare'].map(q => (
                <button key={q} onClick={()=>sendMessage(q)}
                  className="flex-shrink-0 px-3 py-1.5 bg-orange-50 text-orange-600 border border-orange-200 rounded-full text-xs font-semibold hover:bg-orange-100 transition-colors">
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <div className="p-3 bg-white border-t border-gray-100 flex-shrink-0">
            <div className="flex gap-2">
              <input ref={inputRef} value={input} onChange={e=>setInput(e.target.value)}
                onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendMessage()}}}
                placeholder="Ask about products, orders, returns…"
                className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm outline-none focus:border-orange-400 focus:bg-white transition-all"/>
              <button onClick={()=>sendMessage()} disabled={!input.trim()}
                className="w-10 h-10 bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-white rounded-2xl flex items-center justify-center transition-all active:scale-95 shadow-md flex-shrink-0">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
                </svg>
              </button>
            </div>
            <p className="text-center text-xs text-gray-300 mt-1.5">Powered by ShopFlow AI</p>
          </div>
        </div>
      )}

      {/* FAB */}
      <button onClick={()=>setOpen(!open)}
        className="fixed bottom-5 right-5 w-14 h-14 bg-gradient-to-br from-orange-500 to-red-500 text-white rounded-full shadow-2xl shadow-orange-300 flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-50">
        {open
          ? <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12"/></svg>
          : <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/></svg>}
        {!open && unread>0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-black rounded-full flex items-center justify-center shadow-md animate-bounce">{unread}</span>
        )}
      </button>

      <style>{`
        @keyframes chatSlideUp {
          from { opacity:0; transform:translateY(16px) scale(0.97); }
          to   { opacity:1; transform:translateY(0) scale(1); }
        }
        .scrollbar-hide::-webkit-scrollbar { display:none; }
      `}</style>
    </>
  )
}
