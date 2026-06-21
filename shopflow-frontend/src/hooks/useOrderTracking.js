import { useEffect, useState } from 'react'

/**
 * Real-time order tracking via SSE (Server-Sent Events).
 * The React frontend subscribes to /api/orders/:id/track
 * and receives live status updates pushed from the backend.
 * No polling — pure push-based real-time architecture.
 */
export const useOrderTracking = (orderId, token) => {
  const [status,    setStatus]    = useState(null)
  const [history,   setHistory]   = useState([])
  const [connected, setConnected] = useState(false)
  const [error,     setError]     = useState(null)

  useEffect(() => {
    if (!orderId || !token) return
    const url = `/api/orders/${orderId}/track`
    const es  = new EventSource(url)
    es.onopen  = () => { setConnected(true); setError(null) }
    es.addEventListener('order-status', (e) => {
      const d = JSON.parse(e.data)
      setStatus(d.status)
      setHistory(prev => [...prev, { status: d.status, time: new Date().toISOString() }])
    })
    es.onerror = () => { setConnected(false); setError('Connection lost'); es.close() }
    return () => es.close()
  }, [orderId, token])

  return { status, history, connected, error }
}
