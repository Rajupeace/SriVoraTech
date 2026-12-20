import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

if (typeof document !== 'undefined') {
  const activateFonts = () => {
    document.querySelectorAll('link[data-async-font="true"]').forEach((linkEl) => {
      linkEl.media = 'all'
    })
  }
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(activateFonts, { timeout: 600 })
  } else {
    setTimeout(activateFonts, 120)
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
