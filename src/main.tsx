import { createRoot } from 'react-dom/client'
import App from './App'
import { GameProvider } from './game/store'
import './styles.css'

const container = document.getElementById('root')
if (!container) throw new Error('Root element not found')

createRoot(container).render(
  <GameProvider>
    <App />
  </GameProvider>,
)
