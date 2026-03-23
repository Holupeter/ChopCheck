import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { DiabetesProvider } from './context/DiabetesContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <DiabetesProvider>
      <App />
    </DiabetesProvider>
  </StrictMode>,
)