import { useDispatch } from 'react-redux'
import { removeFromCart, updateQuantity } from '../../store/slices/cartSlice'
import { FiTrash2, FiMinus, FiPlus } from 'react-icons/fi'

export default function CartItem({ item }) {
  const dispatch = useDispatch()
  return (
    <div className="flex items-center gap-4 py-4 border-b border-gray-100 last:border-0">
      <div className="w-14 h-14 bg-gray-100 rounded-lg flex-shrink-0 flex items-center justify-center text-2xl">📦</div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-gray-900 truncate">{item.productName}</p>
        <p className="text-blue-600 font-bold text-sm">₹{Number(item.price).toLocaleString('en-IN')}</p>
      </div>
      <div className="flex items-center gap-2">
        <button onClick={() => dispatch(item.quantity > 1 ? updateQuantity({ productId: item.productId, quantity: item.quantity - 1 }) : removeFromCart(item.productId))}
          className="w-7 h-7 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50">
          <FiMinus size={12}/>
        </button>
        <span className="w-6 text-center font-semibold text-sm">{item.quantity}</span>
        <button onClick={() => dispatch(updateQuantity({ productId: item.productId, quantity: item.quantity + 1 }))}
          className="w-7 h-7 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50">
          <FiPlus size={12}/>
        </button>
      </div>
      <p className="font-bold text-gray-900 w-20 text-right text-sm">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
      <button onClick={() => dispatch(removeFromCart(item.productId))} className="text-gray-400 hover:text-red-500 transition-colors p-1">
        <FiTrash2 size={16}/>
      </button>
    </div>
  )
}
