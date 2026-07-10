import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { BrowserRouter } from "react-router-dom"
import { ThemeProvider } from './context/themProvider.jsx'
import ThemeToggle from './components/themeToggle.jsx'
import App from './App.jsx'
import { AppProvider } from './context/appContext.jsx'

createRoot(document.getElementById('root')).render(
   <AppProvider>
   <ThemeProvider> {/* 👈 यहाँ रैप करें */}
      <App />
    </ThemeProvider>
</AppProvider>
)
