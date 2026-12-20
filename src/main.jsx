import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

if (typeof document !== 'undefined') {
  document.querySelectorAll('link[data-async-font="true"]').forEach((linkEl) => {
    linkEl.media = 'all'
  })
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
