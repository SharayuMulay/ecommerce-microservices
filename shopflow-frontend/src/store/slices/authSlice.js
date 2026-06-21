import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import toast from 'react-hot-toast'

// Try real API first, fall back to mock if backend not running
const tryApi = async (url, body) => {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(3000)
    })
    if (res.ok) return await res.json()
    return null
  } catch {
    return null
  }
}

// Mock user store (persists in localStorage)
const getMockUsers = () => JSON.parse(localStorage.getItem('mockUsers') || '[]')
const saveMockUsers = (users) => localStorage.setItem('mockUsers', JSON.stringify(users))

const mockRegister = (fullName, email, password) => {
  const users = getMockUsers()
  if (users.find(u => u.email === email)) throw new Error('Email already registered')
  const user = { userId: 'user-' + Date.now(), fullName, email, role: 'CUSTOMER', accessToken: 'mock-token-' + Date.now(), refreshToken: 'mock-refresh-' + Date.now() }
  saveMockUsers([...users, { ...user, password }])
  return user
}

const mockLogin = (email, password) => {
  const users = getMockUsers()
  const user = users.find(u => u.email === email && u.password === password)
  if (!user) throw new Error('Invalid email or password')
  return { ...user, accessToken: 'mock-token-' + Date.now() }
}

export const register = createAsyncThunk('auth/register', async ({ fullName, email, password }, { rejectWithValue }) => {
  try {
    // Try real API
    const apiRes = await tryApi('/api/auth/register', { fullName, email, password })
    if (apiRes?.data) return apiRes.data
    // Fall back to mock
    const user = mockRegister(fullName, email, password)
    toast.success('Account created! (Demo mode)')
    return user
  } catch (err) {
    return rejectWithValue(err.message || 'Registration failed')
  }
})

export const login = createAsyncThunk('auth/login', async ({ email, password }, { rejectWithValue }) => {
  try {
    // Try real API
    const apiRes = await tryApi('/api/auth/login', { email, password })
    if (apiRes?.data) return apiRes.data
    // Fall back to mock
    const user = mockLogin(email, password)
    toast.success('Welcome back, ' + user.fullName.split(' ')[0] + '!')
    return user
  } catch (err) {
    return rejectWithValue(err.message || 'Login failed')
  }
})

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user:      JSON.parse(localStorage.getItem('shopflow_user') || 'null'),
    token:     localStorage.getItem('shopflow_token') || null,
    isLoading: false,
    error:     null,
  },
  reducers: {
    logout: (s) => {
      s.user = null; s.token = null
      localStorage.removeItem('shopflow_user')
      localStorage.removeItem('shopflow_token')
      toast.success('Logged out successfully')
    },
    clearError: (s) => { s.error = null },
  },
  extraReducers: (b) => {
    b
      .addCase(login.pending,    (s)    => { s.isLoading = true;  s.error = null })
      .addCase(login.fulfilled,  (s, a) => {
        s.isLoading = false; s.user = a.payload; s.token = a.payload.accessToken
        localStorage.setItem('shopflow_user',  JSON.stringify(a.payload))
        localStorage.setItem('shopflow_token', a.payload.accessToken)
      })
      .addCase(login.rejected,   (s, a) => { s.isLoading = false; s.error = a.payload; toast.error(a.payload) })
      .addCase(register.pending,   (s)    => { s.isLoading = true;  s.error = null })
      .addCase(register.fulfilled, (s, a) => {
        s.isLoading = false; s.user = a.payload; s.token = a.payload.accessToken
        localStorage.setItem('shopflow_user',  JSON.stringify(a.payload))
        localStorage.setItem('shopflow_token', a.payload.accessToken)
      })
      .addCase(register.rejected,  (s, a) => { s.isLoading = false; s.error = a.payload; toast.error(a.payload) })
  }
})

export const { logout, clearError } = authSlice.actions
export default authSlice.reducer
