import './gltfSetup' // pertama: pasang path decoder Draco lokal sebelum modul lain preload GLB
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/poppins/600.css'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/jetbrains-mono/400.css'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
