import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

const clientKey = (import.meta as any).env.VITE_MIDTRANS_CLIENT_KEY as string | undefined

function ensureMidtransScript(): Promise<void> {
  return new Promise((resolve) => {
    if (!clientKey) {
      console.warn('⚠️ Missing VITE_MIDTRANS_CLIENT_KEY. Midtrans Snap will not load.')
      resolve()
      return
    }

    // Check if snap is already loaded
    if (typeof (window as any).snap !== 'undefined') {
      console.log('✓ Midtrans Snap script already loaded')
      resolve()
      return
    }

    const existing = document.querySelector('script[data-midtrans-snap]') as HTMLScriptElement | null
    if (existing) {
      // Wait for existing script to load
      existing.onload = () => {
        console.log('✓ Midtrans Snap script loaded successfully')
        resolve()
      }
      existing.onerror = () => {
        console.error('❌ Failed to load Midtrans Snap script')
        resolve()
      }
      return
    }

    const script = document.createElement('script')
    script.src = 'https://app.sandbox.midtrans.com/snap/snap.js'
    script.setAttribute('data-client-key', clientKey)
    script.setAttribute('data-midtrans-snap', 'true')
    
    script.onload = () => {
      console.log('✓ Midtrans Snap script loaded successfully')
      resolve()
    }
    
    script.onerror = () => {
      console.error('❌ Failed to load Midtrans Snap script from CDN')
      resolve()
    }
    
    document.head.appendChild(script)
  })
}

ensureMidtransScript().then(() => {
  createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  )
})
