import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { logout } from '../../store/slices/authSlice'
import { selectCartCount } from '../../store/slices/cartSlice'

export default function Navbar() {
  const dispatch   = useDispatch()
  const navigate   = useNavigate()
  const location   = useLocation()
  const { user }   = useSelector(s => s.auth)
  const count      = useSelector(selectCartCount)
  const [scrolled, setScrolled] = useState(false)
  const [search,   setSearch]   = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    if (search.trim()) navigate(`/products?q=${encodeURIComponent(search.trim())}`)
  }

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-lg' : 'bg-white border-b border-gray-100'}`}>
      {/* Top bar */}
      <div className="bg-gray-900 text-white text-xs py-2 text-center font-medium tracking-wide">
        🚀 Free delivery on orders above ₹999 &nbsp;|&nbsp; Use code <span className="text-orange-400 font-bold">SHOPFLOW10</span> for 10% off
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center gap-4 h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-9 h-9 bg-orange-500 rounded-xl flex items-center justify-center shadow-md">
              <span className="text-white font-black text-sm font-display">SF</span>
            </div>
            <div className="hidden sm:block">
              <span className="font-black text-xl font-display text-gray-900">Shop</span>
              <span className="font-black text-xl font-display text-orange-500">Flow</span>
            </div>
          </Link>

          {/* Search */}
          <form onSubmit={handleSearch} className="flex-1 max-w-2xl mx-4 hidden md:flex">
            <div className="flex w-full rounded-xl overflow-hidden border-2 border-gray-200 hover:border-orange-400 focus-within:border-orange-500 transition-colors bg-white shadow-sm">
              <select className="px-3 py-2 bg-gray-50 border-r border-gray-200 text-sm font-medium text-gray-600 outline-none cursor-pointer">
                <option>All</option>
                <option>Electronics</option>
                <option>Fashion</option>
                <option>Books</option>
              </select>
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search for products, brands and more…"
                className="flex-1 px-4 py-2.5 text-sm outline-none bg-white"
              />
              <button type="submit" className="px-4 bg-orange-500 hover:bg-orange-600 transition-colors">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                </svg>
              </button>
            </div>
          </form>

          {/* Right actions */}
          <div className="flex items-center gap-1 sm:gap-2 ml-auto md:ml-0">
            {user ? (
              <>
                <Link to="/orders" className="hidden sm:flex flex-col items-center px-3 py-1.5 hover:bg-gray-50 rounded-xl transition-colors group">
                  <svg className="w-5 h-5 text-gray-600 group-hover:text-orange-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                  </svg>
                  <span className="text-xs text-gray-500 font-medium">Orders</span>
                </Link>
                <div className="hidden sm:flex flex-col items-center px-3 py-1.5 rounded-xl">
                  <span className="text-xs font-bold text-gray-900 truncate max-w-20">{user.fullName?.split(' ')[0]}</span>
                  <button onClick={() => { dispatch(logout()); navigate('/') }}
                    className="text-xs text-orange-500 hover:text-orange-600 font-medium">Logout</button>
                </div>
              </>
            ) : (
              <div className="hidden sm:flex gap-2">
                <Link to="/login"    className="px-4 py-2 text-sm font-semibold text-gray-700 hover:text-orange-500 transition-colors rounded-xl hover:bg-orange-50">Login</Link>
                <Link to="/register" className="px-4 py-2 text-sm font-bold bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-colors shadow-md shadow-orange-200">Sign Up</Link>
              </div>
            )}

            {/* Cart */}
            <Link to="/cart" className="relative flex flex-col items-center px-3 py-1.5 hover:bg-orange-50 rounded-xl transition-colors group">
              <div className="relative">
                <svg className="w-6 h-6 text-gray-700 group-hover:text-orange-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
                </svg>
                {count > 0 && (
                  <span className="absolute -top-2 -right-2 w-5 h-5 bg-orange-500 text-white text-xs font-black rounded-full flex items-center justify-center shadow-md">{count}</span>
                )}
              </div>
              <span className="text-xs text-gray-500 font-medium hidden sm:block">Cart</span>
            </Link>
          </div>
        </div>

        {/* Category nav */}
        <div className="flex items-center gap-6 h-10 overflow-x-auto scrollbar-hide text-sm font-medium border-t border-gray-100">
          {[['All Products','/products'],['Electronics','/products?cat=Electronics'],['Fashion','/products?cat=Fashion'],['Books','/products?cat=Books'],['Sports','/products?cat=Sports'],['Home & Garden','/products?cat=Home'],['Deals','/products?deals=1']].map(([label, href]) => (
            <Link key={label} to={href}
              className={`whitespace-nowrap pb-1 hover:text-orange-500 transition-colors border-b-2 h-full flex items-center ${location.pathname + location.search === href ? 'border-orange-500 text-orange-500' : 'border-transparent text-gray-600'}`}>
              {label === 'Deals' ? <span className="text-orange-500 font-bold">🔥 {label}</span> : label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  )
}
