import { createSlice } from '@reduxjs/toolkit'
import toast from 'react-hot-toast'

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: JSON.parse(localStorage.getItem('cart') || '[]') },
  reducers: {
    addToCart: (s, { payload: p }) => {
      const ex = s.items.find(i => i.productId === p.id)
      if (ex) { ex.quantity += 1; toast.success('Quantity updated') }
      else { s.items.push({ productId: p.id, productName: p.name, price: p.price, quantity: 1, imageUrl: p.imageUrl }); toast.success('Added to cart!') }
      localStorage.setItem('cart', JSON.stringify(s.items))
    },
    removeFromCart: (s, { payload: id }) => { s.items = s.items.filter(i => i.productId !== id); localStorage.setItem('cart', JSON.stringify(s.items)) },
    updateQuantity: (s, { payload: { productId, quantity } }) => { const i = s.items.find(i => i.productId === productId); if (i) i.quantity = quantity; localStorage.setItem('cart', JSON.stringify(s.items)) },
    clearCart: (s) => { s.items = []; localStorage.removeItem('cart') }
  }
})

export const { addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions
export const selectCartTotal = (s) => s.cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0)
export const selectCartCount = (s) => s.cart.items.reduce((sum, i) => sum + i.quantity, 0)
export default cartSlice.reducer
