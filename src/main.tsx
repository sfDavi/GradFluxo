import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Manrope autohospedada: nenhuma requisição a terceiro, e o eixo de peso
// vai até 800, enquanto o Google Fonts só servia até 700
import '@fontsource-variable/manrope'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
