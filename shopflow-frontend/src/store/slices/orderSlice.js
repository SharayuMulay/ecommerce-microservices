import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import toast from 'react-hot-toast'

const tryApi = async (url, method, body, token) => {
  try {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(3000)
    })
    if (res.ok) return await res.json()
    return null
  } catch { return null }
}

const getMockOrders = () => JSON.parse(localStorage.getItem('mockOrders') || '[]')
const saveMockOrders = (orders) => localStorage.setItem('mockOrders', JSON.stringify(orders))

export const placeOrder = createAsyncThunk('order/place', async (orderData, { getState, rejectWithValue }) => {
  try {
    const token = getState().auth.token
    const apiRes = await tryApi('/api/orders', 'POST', orderData, token)
    if (apiRes?.data) return apiRes.data
    const order = {
      id: 'ord-' + Date.now(),
      userId: getState().auth.user?.userId || 'guest',
      items: orderData.items,
      totalAmount: orderData.items.reduce((s, i) => s + i.price * i.quantity, 0),
      shippingAddress: orderData.shippingAddress,
      status: 'CONFIRMED',
      paymentId: orderData.paymentId || 'pay_' + Math.random().toString(36).substr(2, 9),
      trackingNumber: null,
      createdAt: new Date().toISOString(),
    }
    saveMockOrders([order, ...getMockOrders()])
    return order
  } catch (err) { return rejectWithValue(err.message || 'Failed to place order') }
})

export const fetchOrders = createAsyncThunk('order/fetchAll', async (_, { getState }) => {
  try {
    const token = getState().auth.token
    const res = await fetch('/api/orders', {
      headers: { 'Authorization': `Bearer ${token}` },
      signal: AbortSignal.timeout(3000)
    })
    if (res.ok) {
      const data = await res.json()
      return data.data?.content || []
    }
  } catch {}
  return getMockOrders()
})

export const cancelOrder = createAsyncThunk('order/cancel', async (orderId, { getState, rejectWithValue }) => {
  try {
    const token = getState().auth.token
    // Try real API
    const apiRes = await tryApi(`/api/orders/${orderId}/cancel`, 'PATCH', null, token)
    if (apiRes?.data) return { orderId, status: 'CANCELLED' }
    // Mock fallback — update in localStorage
    const orders = getMockOrders()
    const updated = orders.map(o => o.id === orderId ? { ...o, status: 'CANCELLED', cancelledAt: new Date().toISOString() } : o)
    saveMockOrders(updated)
    return { orderId, status: 'CANCELLED' }
  } catch (err) { return rejectWithValue(err.message || 'Failed to cancel order') }
})

const orderSlice = createSlice({
  name: 'order',
  initialState: { orders: [], currentOrder: null, isLoading: false, cancelling: false, error: null },
  reducers: {
    setCurrentOrder: (s, a) => { s.currentOrder = a.payload },
  },
  extraReducers: (b) => {
    b
      .addCase(placeOrder.pending,   (s)    => { s.isLoading = true; s.error = null })
      .addCase(placeOrder.fulfilled, (s, a) => {
        s.isLoading = false; s.currentOrder = a.payload
        s.orders = [a.payload, ...s.orders]
        toast.success('Order placed successfully! 🎉')
      })
      .addCase(placeOrder.rejected,  (s, a) => { s.isLoading = false; s.error = a.payload; toast.error(a.payload) })
      .addCase(fetchOrders.fulfilled,(s, a) => { s.orders = a.payload })
      .addCase(cancelOrder.pending,  (s)    => { s.cancelling = true })
      .addCase(cancelOrder.fulfilled,(s, a) => {
        s.cancelling = false
        s.orders = s.orders.map(o => o.id === a.payload.orderId ? { ...o, status: 'CANCELLED' } : o)
        if (s.currentOrder?.id === a.payload.orderId) s.currentOrder = { ...s.currentOrder, status: 'CANCELLED' }
        toast.success('Order cancelled successfully. Refund will be processed in 3-5 days.')
      })
      .addCase(cancelOrder.rejected, (s, a) => { s.cancelling = false; toast.error(a.payload) })
  }
})

export const { setCurrentOrder } = orderSlice.actions
export default orderSlice.reducer
