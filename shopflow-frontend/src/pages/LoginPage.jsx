import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { login } from '../store/slices/authSlice'

export default function LoginPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { isLoading } = useSelector(s => s.auth)
  const [form, setForm] = useState({ email:'', password:'' })
  const [show, setShow] = useState(false)
  const f = k => e => setForm({...form,[k]:e.target.value})

  const handleSubmit = async (e) => {
    e.preventDefault()
    const res = await dispatch(login(form))
    if (login.fulfilled.match(res)) navigate('/')
  }

  return (
    <div className="min-h-screen flex">
      {/* Left - Form */}
      <div className="flex-1 flex items-center justify-center px-8 py-16">
        <div className="w-full max-w-md">
          <Link to="/" className="flex items-center gap-2 mb-10">
            <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white font-black font-display">SF</span>
            </div>
            <span className="font-black text-2xl font-display"><span className="text-gray-900">Shop</span><span className="text-orange-500">Flow</span></span>
          </Link>

          <h1 className="text-4xl font-black font-display text-gray-900 mb-2">Welcome back!</h1>
          <p className="text-gray-500 mb-8">Sign in to continue your shopping journey</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
              <input type="email" className="input-field text-base" placeholder="you@example.com"
                value={form.email} onChange={f('email')} required/>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Password</label>
              <div className="relative">
                <input type={show?'text':'password'} className="input-field text-base pr-12" placeholder="Enter password"
                  value={form.password} onChange={f('password')} required/>
                <button type="button" onClick={() => setShow(!show)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {show ? '👁' : '🔒'}
                </button>
              </div>
              <div className="flex justify-end mt-2">
                <a href="#" className="text-sm text-orange-500 hover:text-orange-600 font-semibold">Forgot password?</a>
              </div>
            </div>

            <button type="submit" disabled={isLoading}
              className="w-full btn-primary py-4 text-lg font-black rounded-2xl shadow-xl shadow-orange-200">
              {isLoading ? (
                <span className="flex items-center justify-center gap-3">
                  <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Signing in...
                </span>
              ) : 'Sign In →'}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200"/></div>
            <div className="relative flex justify-center"><span className="px-4 bg-white text-gray-400 text-sm font-medium">or continue with</span></div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[['G','Google','bg-red-50 hover:bg-red-100 text-red-600 border-red-200'],['📘','Facebook','bg-blue-50 hover:bg-blue-100 text-blue-600 border-blue-200']].map(([icon,name,cls]) => (
              <button key={name} className={`flex items-center justify-center gap-2 py-3 rounded-xl border-2 font-semibold transition-colors ${cls}`}>
                <span className="font-black">{icon}</span> {name}
              </button>
            ))}
          </div>

          <p className="text-center text-gray-500 mt-8">
            New to ShopFlow?{' '}
            <Link to="/register" className="text-orange-500 hover:text-orange-600 font-black">Create Account</Link>
          </p>
        </div>
      </div>

      {/* Right - Visual */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-gray-900 to-gray-800 items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-30" style={{backgroundImage:'radial-gradient(circle at 50% 50%, #FF4D00 0%, transparent 70%)'}}/>
        <div className="relative text-center text-white p-12">
          <div className="text-8xl mb-8">🛍️</div>
          <h2 className="text-4xl font-black font-display mb-4">Welcome Back!</h2>
          <p className="text-gray-400 text-lg max-w-sm">Your wishlist and orders are waiting for you. Sign in to pick up where you left off.</p>
          <div className="mt-10 grid grid-cols-3 gap-6 text-center">
            {[['10K+','Products'],['50+','Brands'],['Free','Shipping']].map(([n,l]) => (
              <div key={l}>
                <div className="text-2xl font-black text-orange-500 font-display">{n}</div>
                <div className="text-xs text-gray-500 mt-1">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
