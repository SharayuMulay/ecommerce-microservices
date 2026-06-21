import { useState, useMemo, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { MOCK_PRODUCTS } from '../utils/mockData'
import ProductCard from '../components/product/ProductCard'

const SORT_OPTIONS = [
  { value:'featured',   label:'Featured'            },
  { value:'price-low',  label:'Price: Low to High'  },
  { value:'price-high', label:'Price: High to Low'  },
  { value:'rating',     label:'Top Rated'           },
  { value:'discount',   label:'Best Discount'       },
]

export default function ProductsPage() {
  const [searchParams] = useSearchParams()
  const urlCat   = searchParams.get('cat')   || ''
  const urlQuery = searchParams.get('q')     || ''
  const urlDeals = searchParams.get('deals') || ''

  const [sort,     setSort]     = useState('featured')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [selCat,   setSelCat]   = useState(urlCat)
  const [search,   setSearch]   = useState(urlQuery)
  const [minRating,setMinRating]= useState(0)

  // Sync URL params whenever they change (clicking nav links)
  useEffect(() => { setSelCat(urlCat) },   [urlCat])
  useEffect(() => { setSearch(urlQuery) }, [urlQuery])

  const categories = [...new Set(MOCK_PRODUCTS.map(p => p.category))]

  const filtered = useMemo(() => {
    let list = [...MOCK_PRODUCTS]
    if (search)    list = list.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.brand.toLowerCase().includes(search.toLowerCase()))
    if (selCat)    list = list.filter(p => p.category === selCat)
    if (urlDeals)  list = list.filter(p => p.originalPrice && p.originalPrice > p.price)
    if (minPrice)  list = list.filter(p => p.price >= Number(minPrice))
    if (maxPrice)  list = list.filter(p => p.price <= Number(maxPrice))
    if (minRating) list = list.filter(p => p.rating >= minRating)
    switch(sort) {
      case 'price-low':  list.sort((a,b) => a.price - b.price); break
      case 'price-high': list.sort((a,b) => b.price - a.price); break
      case 'rating':     list.sort((a,b) => b.rating - a.rating); break
      case 'discount':   list.sort((a,b) => ((b.originalPrice||b.price)-b.price)/b.price - ((a.originalPrice||a.price)-a.price)/a.price); break
      default: break
    }
    return list
  }, [search, selCat, minPrice, maxPrice, sort, minRating, urlDeals])

  const clearFilters = () => { setSearch(''); setSelCat(''); setMinPrice(''); setMaxPrice(''); setMinRating(0); setSort('featured') }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-4xl font-black font-display text-gray-900">
          {selCat || (urlDeals ? 'Deals' : 'All Products')}
        </h1>
        <p className="text-gray-500 mt-1">
          <span className="font-bold text-orange-500">{filtered.length}</span> products found
          {selCat && <span> in <span className="font-semibold text-gray-700">{selCat}</span></span>}
        </p>
      </div>

      <div className="flex gap-8">
        {/* Sidebar */}
        <aside className="hidden lg:block w-60 flex-shrink-0 space-y-5">

          {/* Search */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <h3 className="font-black font-display text-gray-900 mb-3">Search</h3>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
              <input className="input-field pl-9 text-sm" placeholder="Search…" value={search}
                     onChange={e => setSearch(e.target.value)}/>
            </div>
          </div>

          {/* Categories */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <h3 className="font-black font-display text-gray-900 mb-3">Category</h3>
            <div className="space-y-1">
              <button onClick={() => setSelCat('')}
                className={`w-full text-left px-3 py-2 rounded-xl text-sm font-semibold transition-all ${!selCat ? 'bg-orange-500 text-white' : 'text-gray-600 hover:bg-orange-50 hover:text-orange-600'}`}>
                All ({MOCK_PRODUCTS.length})
              </button>
              {categories.map(cat => (
                <button key={cat} onClick={() => setSelCat(cat)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-sm font-semibold transition-all ${selCat===cat ? 'bg-orange-500 text-white' : 'text-gray-600 hover:bg-orange-50 hover:text-orange-600'}`}>
                  {cat} ({MOCK_PRODUCTS.filter(p=>p.category===cat).length})
                </button>
              ))}
            </div>
          </div>

          {/* Price range */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <h3 className="font-black font-display text-gray-900 mb-3">Price Range</h3>
            <div className="space-y-3">
              <input className="input-field text-sm" type="number" placeholder="Min ₹" value={minPrice}
                     onChange={e => setMinPrice(e.target.value)}/>
              <input className="input-field text-sm" type="number" placeholder="Max ₹" value={maxPrice}
                     onChange={e => setMaxPrice(e.target.value)}/>
            </div>
            {/* Quick ranges */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {[['Under ₹500','','500'],['₹500-2K','500','2000'],['₹2K-10K','2000','10000'],['Above ₹10K','10000','']].map(([l,mn,mx]) => (
                <button key={l} onClick={() => { setMinPrice(mn); setMaxPrice(mx) }}
                  className="text-xs px-2 py-1 bg-gray-50 hover:bg-orange-50 hover:text-orange-600 border border-gray-200 rounded-lg font-medium transition-colors">
                  {l}
                </button>
              ))}
            </div>
          </div>

          {/* Min Rating */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <h3 className="font-black font-display text-gray-900 mb-3">Min Rating</h3>
            <div className="space-y-1">
              {[[0,'All Ratings'],[4,'4★ & above'],[4.5,'4.5★ & above'],[4.7,'4.7★ & above']].map(([val, label]) => (
                <button key={val} onClick={() => setMinRating(val)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-sm font-semibold transition-all ${minRating===val ? 'bg-orange-500 text-white' : 'text-gray-600 hover:bg-orange-50 hover:text-orange-600'}`}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Clear */}
          <button onClick={clearFilters}
            className="w-full py-2.5 border-2 border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:border-orange-400 hover:text-orange-500 transition-colors">
            Clear All Filters
          </button>
        </aside>

        {/* Products grid */}
        <div className="flex-1 min-w-0">
          {/* Sort bar */}
          <div className="flex items-center justify-between mb-5 bg-white rounded-2xl border border-gray-100 px-5 py-3 shadow-sm">
            <span className="text-sm text-gray-500">
              Showing <span className="font-black text-gray-900">{filtered.length}</span> results
            </span>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-400 hidden sm:block">Sort:</span>
              <select value={sort} onChange={e => setSort(e.target.value)}
                className="text-sm font-bold text-gray-800 border-0 outline-none bg-transparent cursor-pointer">
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>

          {/* Mobile category pills */}
          <div className="flex gap-2 overflow-x-auto pb-3 mb-4 lg:hidden">
            <button onClick={() => setSelCat('')}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-bold border transition-all ${!selCat ? 'bg-orange-500 text-white border-orange-500' : 'bg-white text-gray-600 border-gray-200'}`}>
              All
            </button>
            {categories.map(cat => (
              <button key={cat} onClick={() => setSelCat(cat)}
                className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-bold border transition-all ${selCat===cat ? 'bg-orange-500 text-white border-orange-500' : 'bg-white text-gray-600 border-gray-200'}`}>
                {cat}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-24 bg-white rounded-3xl border border-gray-100">
              <div className="text-7xl mb-4">🔍</div>
              <h3 className="text-xl font-bold text-gray-700 mb-2">No products found</h3>
              <p className="text-gray-400 mb-6">Try adjusting your filters</p>
              <button onClick={clearFilters} className="btn-primary px-8 py-3">Clear Filters</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map((p, i) => (
                <div key={p.id} style={{animationDelay:`${Math.min(i,10)*0.04}s`}} className="animate-fade-up">
                  <ProductCard product={p}/>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
