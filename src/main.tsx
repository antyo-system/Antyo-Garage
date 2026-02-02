import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

const clientKey = (import.meta as any).env.VITE_MIDTRANS_CLIENT_KEY as string | undefined

function ensureMidtransScript() {
  if (!clientKey) {
    console.warn('⚠️ Missing VITE_MIDTRANS_CLIENT_KEY. Midtrans Snap will not load.')
    return
  }

  const existing = document.querySelector('script[data-midtrans-snap]') as HTMLScriptElement | null
  if (existing) return

  const script = document.createElement('script')
  script.src = 'https://app.sandbox.midtrans.com/snap/snap.js'
  script.setAttribute('data-client-key', clientKey)
  script.setAttribute('data-midtrans-snap', 'true')
  document.head.appendChild(script)
}

ensureMidtransScript()

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
