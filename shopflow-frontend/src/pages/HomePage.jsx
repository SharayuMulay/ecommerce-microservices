import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { MOCK_PRODUCTS, MOCK_CATEGORIES } from '../utils/mockData'
import { addToCart } from '../store/slices/cartSlice'
import ProductCard from '../components/product/ProductCard'

const BANNERS = [
  { title:'The Future of Mobile', sub:'iPhone 15 Pro from ₹1,29,900', cta:'Shop Now', bg:'from-gray-900 via-gray-800 to-gray-900', accent:'text-orange-400', img:'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&q=80' },
  { title:'Hear Every Detail', sub:'Sony WH-1000XM5 at ₹29,990', cta:'Buy Now', bg:'from-blue-900 via-blue-800 to-indigo-900', accent:'text-blue-300', img:'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=600&q=80' },
  { title:'Work Without Limits', sub:'MacBook Air M2 from ₹1,14,900', cta:'Explore', bg:'from-zinc-900 via-zinc-800 to-stone-900', accent:'text-zinc-300', img:'https://images.unsplash.com/photo-1611186871525-c5d22c3e1b5e?w=600&q=80' },
]

export default function HomePage() {
  const navigate  = useNavigate()
  const [banner, setBanner] = useState(0)
  const [email, setEmail] = useState('')

  useEffect(() => {
    const t = setInterval(() => setBanner(b => (b+1) % BANNERS.length), 4000)
    return () => clearInterval(t)
  }, [])

  const featured = MOCK_PRODUCTS.slice(0, 4)
  const deals    = MOCK_PRODUCTS.filter(p => p.originalPrice && (1 - p.price/p.originalPrice) > 0.1)
  const b = BANNERS[banner]

  return (
    <div className="min-h-screen">

      {/* HERO BANNER */}
      <div className={`bg-gradient-to-r ${b.bg} transition-all duration-700`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-20">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="flex-1 text-white animate-fade-up">
              <div className="flex gap-2 mb-4">
                {BANNERS.map((_,i) => (
                  <button key={i} onClick={() => setBanner(i)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${i===banner ? 'w-8 bg-orange-500' : 'w-4 bg-white/30'}`}/>
                ))}
              </div>
              <p className={`text-sm font-bold uppercase tracking-widest ${b.accent} mb-3`}>Featured Collection</p>
              <h1 className="text-4xl md:text-6xl font-black font-display leading-tight mb-4">{b.title}</h1>
              <p className="text-lg text-white/70 mb-8">{b.sub}</p>
              <div className="flex flex-wrap gap-4">
                <button onClick={() => navigate('/products')}
                  className="px-8 py-3.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-2xl shadow-xl shadow-orange-900/40 active:scale-95 transition-all">
                  {b.cta} →
                </button>
                <button onClick={() => navigate('/products')}
                  className="px-8 py-3.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-2xl border border-white/20 transition-all">
                  Browse All
                </button>
              </div>
            </div>
            <div className="flex-1 flex justify-center">
              <div className="relative">
                <div className="absolute inset-0 bg-orange-500/20 rounded-3xl blur-3xl scale-110"/>
                <img src={b.img} alt="hero" className="relative w-64 md:w-80 h-64 md:h-80 object-cover rounded-3xl shadow-2xl border border-white/10"/>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* STATS BAR */}
      <div className="bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 divide-x divide-gray-700">
          {[['10K+','Happy Customers'],['500+','Products'],['50+','Brands'],['99%','Satisfaction']].map(([n,l]) => (
            <div key={l} className="py-4 px-6 text-center">
              <div className="text-2xl font-black text-orange-500 font-display">{n}</div>
              <div className="text-xs text-gray-400 font-medium mt-0.5">{l}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-16">

        {/* CATEGORIES */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-3xl font-black font-display text-gray-900">Shop by Category</h2>
              <p className="text-gray-500 mt-1">Find exactly what you're looking for</p>
            </div>
          </div>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
            {MOCK_CATEGORIES.map(cat => (
              <Link key={cat.id} to={`/products?cat=${cat.name}`}
                className="group flex flex-col items-center gap-3 p-4 bg-white rounded-2xl border border-gray-100 hover:border-orange-200 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-2xl shadow-md group-hover:scale-110 transition-transform`}>
                  {cat.icon}
                </div>
                <div className="text-center">
                  <p className="font-bold text-gray-900 text-sm">{cat.name}</p>
                  <p className="text-xs text-gray-400">{cat.count} items</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* DEALS OF THE DAY */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-3xl font-black font-display text-gray-900">Deals of the Day</h2>
                <span className="badge bg-red-500 text-white animate-pulse">🔥 HOT</span>
              </div>
              <p className="text-gray-500">Limited time offers — grab before they're gone!</p>
            </div>
            <Link to="/products?deals=1" className="text-orange-500 hover:text-orange-600 font-bold text-sm hidden md:block">View All Deals →</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {deals.map((p, i) => <div key={p.id} style={{animationDelay:`${i*0.1}s`}} className="animate-fade-up"><ProductCard product={p}/></div>)}
          </div>
        </section>

        {/* PROMO BANNERS */}
        <section className="grid md:grid-cols-2 gap-6">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 to-red-600 p-8 text-white shadow-xl">
            <div className="relative z-10">
              <p className="text-orange-100 font-semibold text-sm mb-2">Limited Offer</p>
              <h3 className="text-3xl font-black font-display mb-2">Up to 30% Off<br/>Electronics</h3>
              <Link to="/products?cat=Electronics" className="inline-block mt-4 px-6 py-2.5 bg-white text-orange-600 font-bold rounded-xl hover:bg-orange-50 transition-colors">Shop Now</Link>
            </div>
            <div className="absolute -bottom-6 -right-6 text-9xl opacity-20">📱</div>
          </div>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 to-gray-700 p-8 text-white shadow-xl">
            <div className="relative z-10">
              <p className="text-gray-400 font-semibold text-sm mb-2">New Arrivals</p>
              <h3 className="text-3xl font-black font-display mb-2">Fresh Books<br/>for Developers</h3>
              <Link to="/products?cat=Books" className="inline-block mt-4 px-6 py-2.5 bg-orange-500 text-white font-bold rounded-xl hover:bg-orange-600 transition-colors">Explore →</Link>
            </div>
            <div className="absolute -bottom-6 -right-6 text-9xl opacity-20">📚</div>
          </div>
        </section>

        {/* FEATURED PRODUCTS */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-3xl font-black font-display text-gray-900">Top Picks For You</h2>
              <p className="text-gray-500 mt-1">Handpicked by our experts</p>
            </div>
            <Link to="/products" className="text-orange-500 hover:text-orange-600 font-bold text-sm hidden md:block">View All →</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {featured.map((p,i) => <div key={p.id} style={{animationDelay:`${i*0.1}s`}} className="animate-fade-up"><ProductCard product={p}/></div>)}
          </div>
        </section>

        {/* TRUST BADGES */}
        <section className="bg-white rounded-3xl border border-gray-100 p-8 shadow-sm">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              ['🚚','Free Shipping','On orders above ₹999'],
              ['🔄','Easy Returns','30-day return policy'],
              ['🔒','Secure Payment','256-bit SSL encryption'],
              ['🎧','24/7 Support','Always here to help'],
            ].map(([icon, title, sub]) => (
              <div key={title} className="flex items-center gap-4">
                <div className="text-3xl">{icon}</div>
                <div>
                  <p className="font-bold text-gray-900">{title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* NEWSLETTER */}
        <section className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-3xl p-10 text-white text-center shadow-2xl">
          <h2 className="text-3xl font-black font-display mb-2">Get Exclusive Deals</h2>
          <p className="text-gray-400 mb-8">Subscribe and be the first to know about our best offers</p>
          <form onSubmit={e => { e.preventDefault(); setEmail('') }} className="flex max-w-md mx-auto gap-3">
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="Enter your email" required
              className="flex-1 px-5 py-3 bg-white/10 border border-white/20 text-white placeholder-gray-400 rounded-xl outline-none focus:border-orange-400 transition-colors"/>
            <button type="submit" className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl transition-colors shadow-lg shadow-orange-900/40 whitespace-nowrap">
              Subscribe
            </button>
          </form>
        </section>
      </div>

      {/* FOOTER */}
      <footer className="bg-gray-900 text-white mt-16 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center"><span className="font-black text-sm">SF</span></div>
              <span className="font-black text-xl font-display"><span>Shop</span><span className="text-orange-500">Flow</span></span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">Event-driven e-commerce platform built with Apache Kafka microservices.</p>
          </div>
          {[['Quick Links',['Home','Products','Deals','Cart']],['Account',['Login','Register','My Orders','Wishlist']],['Support',['FAQ','Contact Us','Returns','Track Order']]].map(([title, links]) => (
            <div key={title}>
              <h4 className="font-bold mb-4 text-white">{title}</h4>
              <ul className="space-y-2">
                {links.map(l => <li key={l}><Link to="/" className="text-gray-400 hover:text-orange-400 transition-colors text-sm">{l}</Link></li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-500">
          <p>© 2025 ShopFlow. Built with ❤️ using Spring Boot + React + Apache Kafka</p>
          <div className="flex gap-2">
            {['Visa','Mastercard','UPI','PayTM'].map(p => (
              <span key={p} className="px-2.5 py-1 bg-gray-800 rounded text-xs font-medium">{p}</span>
            ))}
          </div>
        </div>
      </footer>
    </div>
  )
}
