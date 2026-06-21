import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { register } from '../store/slices/authSlice'

export default function RegisterPage() {
  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const { isLoading } = useSelector(s => s.auth)
  const [form, setForm]   = useState({ fullName:'', email:'', password:'' })
  const [show, setShow]   = useState(false)
  const [agree, setAgree] = useState(false)
  const f = k => e => setForm({...form,[k]:e.target.value})

  const handleSubmit = async (e) => {
    e.preventDefault()
    const res = await dispatch(register(form))
    if (register.fulfilled.match(res)) navigate('/')
  }

  const strength = form.password.length === 0 ? 0 : form.password.length < 6 ? 1 : form.password.length < 10 ? 2 : 3

  return (
    <div className="min-h-screen flex">
      <div className="flex-1 flex items-center justify-center px-8 py-16">
        <div className="w-full max-w-md">
          <Link to="/" className="flex items-center gap-2 mb-8">
            <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white font-black font-display">SF</span>
            </div>
            <span className="font-black text-2xl font-display"><span className="text-gray-900">Shop</span><span className="text-orange-500">Flow</span></span>
          </Link>

          <h1 className="text-4xl font-black font-display text-gray-900 mb-2">Create Account</h1>
          <p className="text-gray-500 mb-8">Join millions of happy shoppers on ShopFlow</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Full Name</label>
              <input type="text" className="input-field text-base" placeholder="John Doe"
                value={form.fullName} onChange={f('fullName')} required/>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
              <input type="email" className="input-field text-base" placeholder="you@example.com"
                value={form.email} onChange={f('email')} required/>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Password</label>
              <div className="relative">
                <input type={show?'text':'password'} className="input-field text-base pr-12" placeholder="Min 8 characters"
                  value={form.password} onChange={f('password')} required minLength={8}/>
                <button type="button" onClick={() => setShow(!show)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">{show?'👁':'🔒'}</button>
              </div>
              {form.password && (
                <div className="mt-2">
                  <div className="flex gap-1 mb-1">
                    {[1,2,3].map(i => (
                      <div key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i<=strength ? ['','bg-red-400','bg-yellow-400','bg-green-500'][strength] : 'bg-gray-200'}`}/>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500">{['','Weak','Fair','Strong'][strength]} password</p>
                </div>
              )}
            </div>
            <label className="flex items-start gap-3 cursor-pointer">
              <input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)}
                className="w-4 h-4 accent-orange-500 mt-0.5 flex-shrink-0"/>
              <span className="text-sm text-gray-600">
                I agree to the <a href="#" className="text-orange-500 font-semibold">Terms of Service</a> and <a href="#" className="text-orange-500 font-semibold">Privacy Policy</a>
              </span>
            </label>

            <button type="submit" disabled={isLoading || !agree}
              className="w-full btn-primary py-4 text-lg font-black rounded-2xl shadow-xl shadow-orange-200">
              {isLoading ? 'Creating Account...' : 'Create Account →'}
            </button>
          </form>

          <p className="text-center text-gray-500 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-orange-500 hover:text-orange-600 font-black">Sign In</Link>
          </p>
        </div>
      </div>

      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-orange-500 to-red-600 items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0" style={{backgroundImage:'radial-gradient(circle at 30% 70%, rgba(255,255,255,0.15) 0%, transparent 60%)'}}/>
        <div className="relative text-center text-white p-12">
          <div className="text-8xl mb-8">🎁</div>
          <h2 className="text-4xl font-black font-display mb-4">Join ShopFlow!</h2>
          <p className="text-orange-100 text-lg max-w-sm mb-8">Get ₹200 off your first order when you sign up today.</p>
          <div className="space-y-3">
            {['✓ Free delivery on first order','✓ Exclusive member-only deals','✓ Easy 30-day returns','✓ 24/7 customer support'].map(b => (
              <div key={b} className="text-left text-orange-100 font-semibold">{b}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
