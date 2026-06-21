import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { addToCart } from '../../store/slices/cartSlice'

function Stars({ rating }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1,2,3,4,5].map(i => (
        <svg key={i} className={`w-3.5 h-3.5 ${i <= Math.round(rating) ? 'text-amber-400' : 'text-gray-200'}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
        </svg>
      ))}
    </div>
  )
}

export default function ProductCard({ product }) {
  const dispatch = useDispatch()
  const [wishlist, setWishlist] = useState(false)
  const [adding, setAdding] = useState(false)
  const discount = product.originalPrice ? Math.round((1 - product.price/product.originalPrice)*100) : 0

  const handleAddToCart = async (e) => {
    e.preventDefault()
    setAdding(true)
    dispatch(addToCart(product))
    setTimeout(() => setAdding(false), 1000)
  }

  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-gray-100 card-hover shadow-sm">
      <Link to={`/products/${product.id}`} className="block relative">
        {/* Image */}
        <div className="relative overflow-hidden bg-gray-50" style={{aspectRatio:'1'}}>
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={e => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(product.name)}&size=400&background=f3f4f6&color=374151&font-size=0.15` }}
          />
          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {discount > 0 && <span className="badge bg-green-500 text-white">{discount}% OFF</span>}
            {product.badge && <span className="badge bg-orange-500 text-white">{product.badge}</span>}
          </div>
          {/* Wishlist */}
          <button onClick={e => { e.preventDefault(); setWishlist(!wishlist) }}
            className="absolute top-2 right-2 w-8 h-8 bg-white rounded-full shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-110">
            <svg className={`w-4 h-4 transition-colors ${wishlist ? 'text-red-500 fill-red-500' : 'text-gray-400'}`} fill={wishlist ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
            </svg>
          </button>
          {product.stockQuantity < 10 && product.stockQuantity > 0 && (
            <div className="absolute bottom-2 left-2 badge bg-red-100 text-red-600">Only {product.stockQuantity} left!</div>
          )}
        </div>

        {/* Info */}
        <div className="p-4">
          <p className="text-xs font-semibold text-orange-500 uppercase tracking-wide mb-1">{product.brand}</p>
          <h3 className="font-semibold text-gray-900 text-sm leading-snug line-clamp-2 mb-2 group-hover:text-orange-500 transition-colors min-h-10">{product.name}</h3>

          <div className="flex items-center gap-2 mb-2">
            <Stars rating={product.rating}/>
            <span className="text-xs text-gray-500">({product.reviewCount?.toLocaleString()})</span>
          </div>

          <div className="flex items-end gap-2 mb-3">
            <span className="text-lg font-black text-gray-900 font-display">₹{Number(product.price).toLocaleString('en-IN')}</span>
            {product.originalPrice && (
              <span className="text-sm text-gray-400 line-through">₹{Number(product.originalPrice).toLocaleString('en-IN')}</span>
            )}
          </div>

          <div className="flex items-center gap-1 text-xs text-green-600 font-medium mb-3">
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
            Free delivery &nbsp;·&nbsp; In Stock
          </div>
        </div>
      </Link>

      <div className="px-4 pb-4">
        <button onClick={handleAddToCart} disabled={product.stockQuantity <= 0}
          className={`w-full py-2.5 rounded-xl font-bold text-sm transition-all duration-300 flex items-center justify-center gap-2 ${
            adding ? 'bg-green-500 text-white' : 'bg-orange-500 hover:bg-orange-600 active:scale-95 text-white shadow-md shadow-orange-200'
          } disabled:opacity-50 disabled:cursor-not-allowed`}>
          {adding ? (
            <><svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg> Added!</>
          ) : product.stockQuantity > 0 ? (
            <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/></svg> Add to Cart</>
          ) : 'Out of Stock'}
        </button>
      </div>
    </div>
  )
}
