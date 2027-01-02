import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/manrope'
import '@fontsource-variable/newsreader'
import '@fontsource-variable/newsreader/wght-italic.css'
import './style.css'
import './styles/dialogue.css'
import './styles/exhibits.css'
import './styles/case-board.css'
import './styles/bonus.css'
import './styles/profile.css'
import './styles/atmosphere.css'
import './styles/account.css'
import './styles/timeline-hud.css'
import './styles/search-fx.css'
import './styles/notes.css'
import './styles/career.css'
import './styles/shortcuts.css'
import './styles/district-map.css'
import './styles/syndicate.css'
import './styles/daily.css'
import './styles/guided.css'
import './styles/chapter-banner.css'
import { App } from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
