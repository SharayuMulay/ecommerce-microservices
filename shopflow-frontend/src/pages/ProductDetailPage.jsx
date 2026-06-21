import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { MOCK_PRODUCTS } from '../utils/mockData'
import { addToCart } from '../store/slices/cartSlice'
import ProductCard from '../components/product/ProductCard'

function Stars({ rating, showNum=true }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex">
        {[1,2,3,4,5].map(i => (
          <svg key={i} className={`w-5 h-5 ${i<=Math.round(rating)?'text-amber-400':'text-gray-200'}`} fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
          </svg>
        ))}
      </div>
      {showNum && <span className="font-bold text-gray-700">{rating}</span>}
    </div>
  )
}

export default function ProductDetailPage() {
  const { id }   = useParams()
  const dispatch = useDispatch()
  const product  = MOCK_PRODUCTS.find(p => p.id === id) || MOCK_PRODUCTS[0]
  const related  = MOCK_PRODUCTS.filter(p => p.id !== product.id && p.category === product.category).slice(0,4)
  const [qty,    setQty]    = useState(1)
  const [added,  setAdded]  = useState(false)
  const [tab,    setTab]    = useState('description')
  const discount = product.originalPrice ? Math.round((1 - product.price/product.originalPrice)*100) : 0

  const handleAdd = () => {
    for(let i=0; i<qty; i++) dispatch(addToCart(product))
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-8">
        <Link to="/" className="hover:text-orange-500 transition-colors">Home</Link>
        <span>/</span>
        <Link to="/products" className="hover:text-orange-500 transition-colors">Products</Link>
        <span>/</span>
        <Link to={`/products?cat=${product.category}`} className="hover:text-orange-500 transition-colors">{product.category}</Link>
        <span>/</span>
        <span className="text-gray-900 font-medium truncate max-w-xs">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
        {/* Images */}
        <div className="space-y-4">
          <div className="relative bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm" style={{aspectRatio:'1'}}>
            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover"
              onError={e => e.target.src=`https://ui-avatars.com/api/?name=${encodeURIComponent(product.name)}&size=600&background=f3f4f6&color=374151`}/>
            {discount > 0 && <div className="absolute top-4 left-4 badge bg-green-500 text-white text-sm py-1.5">{discount}% OFF</div>}
          </div>
          <div className="grid grid-cols-4 gap-3">
            {[product.imageUrl, product.imageUrl, product.imageUrl, product.imageUrl].map((img,i) => (
              <div key={i} className="aspect-square bg-white rounded-xl overflow-hidden border-2 border-orange-400 cursor-pointer">
                <img src={img} alt="" className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity"/>
              </div>
            ))}
          </div>
        </div>

        {/* Details */}
        <div>
          <p className="text-orange-500 font-bold uppercase tracking-widest text-sm mb-2">{product.brand}</p>
          <h1 className="text-3xl font-black font-display text-gray-900 leading-tight mb-4">{product.name}</h1>

          <div className="flex items-center gap-4 mb-6">
            <Stars rating={product.rating}/>
            <span className="text-gray-500 text-sm">({product.reviewCount?.toLocaleString()} reviews)</span>
            <span className="h-4 w-px bg-gray-200"/>
            <span className="text-green-600 font-bold text-sm">✓ In Stock ({product.stockQuantity})</span>
          </div>

          {/* Price */}
          <div className="bg-orange-50 rounded-2xl p-5 mb-6">
            <div className="flex items-end gap-3 mb-1">
              <span className="text-4xl font-black font-display text-gray-900">₹{Number(product.price).toLocaleString('en-IN')}</span>
              {product.originalPrice && <span className="text-xl text-gray-400 line-through mb-1">₹{Number(product.originalPrice).toLocaleString('en-IN')}</span>}
              {discount > 0 && <span className="badge bg-green-500 text-white mb-1">Save {discount}%</span>}
            </div>
            <p className="text-green-700 font-semibold text-sm">You save ₹{(product.originalPrice - product.price).toLocaleString('en-IN')}!</p>
          </div>

          {/* Offers */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-6 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-3">Available Offers</h3>
            <div className="space-y-2 text-sm">
              {['Bank Offer: 10% off on HDFC Credit Cards','No Cost EMI on orders above ₹3000','Extra 5% off with ShopFlow Pay'].map(o => (
                <div key={o} className="flex gap-2 text-gray-600">
                  <span className="text-green-500 font-bold flex-shrink-0">✓</span>
                  <span>{o}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quantity */}
          <div className="flex items-center gap-4 mb-6">
            <span className="font-semibold text-gray-700">Quantity:</span>
            <div className="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden">
              <button onClick={() => setQty(q => Math.max(1,q-1))} className="px-4 py-2.5 hover:bg-gray-50 text-xl font-bold transition-colors">−</button>
              <span className="px-5 py-2.5 font-bold text-gray-900 border-x-2 border-gray-200 text-lg min-w-16 text-center">{qty}</span>
              <button onClick={() => setQty(q => Math.min(product.stockQuantity,q+1))} className="px-4 py-2.5 hover:bg-gray-50 text-xl font-bold transition-colors">+</button>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-4 mb-6">
            <button onClick={handleAdd}
              className={`flex-1 py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-3 transition-all duration-300 shadow-lg ${
                added ? 'bg-green-500 shadow-green-200 text-white' : 'bg-orange-500 hover:bg-orange-600 shadow-orange-200 text-white active:scale-95'}`}>
              {added ? '✓ Added to Cart!' : '🛒 Add to Cart'}
            </button>
            <button className="flex-1 py-4 bg-gray-900 hover:bg-gray-800 text-white rounded-2xl font-black text-lg transition-all active:scale-95 shadow-lg">
              ⚡ Buy Now
            </button>
          </div>

          {/* Delivery */}
          <div className="grid grid-cols-3 gap-4 text-center">
            {[['🚚','Free Delivery','Above ₹999'],['🔄','Easy Return','30 days'],['🔒','Secure Pay','100% safe']].map(([i,t,s]) => (
              <div key={t} className="bg-gray-50 rounded-xl p-3">
                <div className="text-2xl mb-1">{i}</div>
                <div className="font-bold text-gray-800 text-xs">{t}</div>
                <div className="text-gray-500 text-xs">{s}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm mb-16 overflow-hidden">
        <div className="flex border-b border-gray-100">
          {['description','specifications','reviews'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex-1 py-4 font-bold text-sm capitalize transition-colors ${tab===t ? 'text-orange-500 border-b-2 border-orange-500 bg-orange-50' : 'text-gray-500 hover:text-gray-700'}`}>
              {t === 'reviews' ? `Reviews (${product.reviewCount?.toLocaleString()})` : t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
        <div className="p-8">
          {tab === 'description' && (
            <p className="text-gray-600 leading-relaxed text-base">{product.description}</p>
          )}
          {tab === 'specifications' && (
            <div className="grid md:grid-cols-2 gap-4">
              {[['Brand',product.brand],['Category',product.category],['Rating',`${product.rating}/5`],['In Stock',`${product.stockQuantity} units`],['SKU',product.id]].map(([k,v]) => (
                <div key={k} className="flex justify-between py-3 border-b border-gray-50">
                  <span className="font-semibold text-gray-500">{k}</span>
                  <span className="font-bold text-gray-900">{v}</span>
                </div>
              ))}
            </div>
          )}
          {tab === 'reviews' && (
            <div className="space-y-6">
              <div className="flex items-center gap-6 p-6 bg-orange-50 rounded-2xl">
                <div className="text-center">
                  <div className="text-6xl font-black text-gray-900 font-display">{product.rating}</div>
                  <Stars rating={product.rating} showNum={false}/>
                  <div className="text-sm text-gray-500 mt-1">{product.reviewCount?.toLocaleString()} reviews</div>
                </div>
                <div className="flex-1 space-y-2">
                  {[5,4,3,2,1].map(r => (
                    <div key={r} className="flex items-center gap-3">
                      <span className="text-xs font-semibold text-gray-500 w-4">{r}★</span>
                      <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div className="bg-amber-400 h-full rounded-full" style={{width:`${r===5?70:r===4?20:r===3?7:r===2?2:1}%`}}/>
                      </div>
                      <span className="text-xs text-gray-400 w-8">{r===5?70:r===4?20:r===3?7:r===2?2:1}%</span>
                    </div>
                  ))}
                </div>
              </div>
              {['Great product, exactly as described!','Fast delivery, very happy with purchase.','Excellent quality, highly recommend.'].map((rev,i) => (
                <div key={i} className="p-5 bg-gray-50 rounded-2xl">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center font-bold text-orange-600">U</div>
                    <div>
                      <div className="font-bold text-gray-900">Verified Buyer</div>
                      <Stars rating={5} showNum={false}/>
                    </div>
                  </div>
                  <p className="text-gray-600">{rev}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section>
          <h2 className="text-3xl font-black font-display text-gray-900 mb-6">You May Also Like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {related.map(p => <ProductCard key={p.id} product={p}/>)}
          </div>
        </section>
      )}
    </div>
  )
}
