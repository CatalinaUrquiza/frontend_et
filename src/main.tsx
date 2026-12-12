import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
// JS de Bootstrap: hace funcionar el carrusel y los menús desplegables
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
// Nuestros estilos van al final para que tengan prioridad sobre Bootstrap
import './App.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>

    <BrowserRouter> 
      <App />
    </BrowserRouter>

  </StrictMode>,
)