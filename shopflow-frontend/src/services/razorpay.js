
// ─────────────────────────────────────────────────────────────
// RAZORPAY TEST MODE
// Steps to get your own test keys (free, 2 minutes):
//   1. Go to https://razorpay.com → Sign Up (free)
//   2. Dashboard → Settings → API Keys → Generate Test Key
//   3. Replace RAZORPAY_KEY_ID below with your key_id
// ─────────────────────────────────────────────────────────────
const RAZORPAY_KEY_ID = 'rzp_test_SwRhIlAmzZkB51' // Demo test key

export const loadRazorpay = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) { resolve(true); return }
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload  = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export const initiateRazorpayPayment = async ({ amount, orderId, userEmail, userName, userPhone, onSuccess, onFailure }) => {
  const loaded = await loadRazorpay()
  if (!loaded) {
    onFailure('Razorpay SDK failed to load. Check internet connection.')
    return
  }

  const options = {
    key: RAZORPAY_KEY_ID,
    amount: amount * 100,           // Razorpay expects paise
    currency: 'INR',
    name: 'ShopFlow',
    description: `Order #${orderId?.substring(0,8).toUpperCase()}`,
    image: 'https://ui-avatars.com/api/?name=SF&background=f97316&color=fff&size=64&bold=true',
    order_id: null,                 // Set when using real backend
    prefill: {
      name:  userName  || 'ShopFlow Customer',
      email: userEmail || '',
      contact: userPhone || '',
    },
    notes: { order_id: orderId },
    theme: { color: '#f97316' },    // Orange to match ShopFlow brand
    modal: {
      ondismiss: () => onFailure('Payment cancelled by user')
    },
    handler: (response) => {
      // response contains:
      // razorpay_payment_id — actual payment ID
      // razorpay_order_id   — order ID (if order was created on backend)
      // razorpay_signature  — signature for verification
      onSuccess({
        paymentId:  response.razorpay_payment_id,
        orderId:    response.razorpay_order_id,
        signature:  response.razorpay_signature,
      })
    }
  }

  const rzp = new window.Razorpay(options)
  rzp.on('payment.failed', (resp) => {
    onFailure(resp.error?.description || 'Payment failed')
  })
  rzp.open()
}
