import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './site/site.css'
import './site/lux.css'

// «дорогой» вид (lux.css): включён до первой отрисовки; на черновике переключатель «Сейчас | Дорого» может его снять
document.documentElement.classList.add('lux')
import { Site } from './site/Site.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Site />
  </StrictMode>,
)
