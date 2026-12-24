import '@fontsource/ibm-plex-sans-arabic/400.css'
import '@fontsource/ibm-plex-sans-arabic/500.css'
import '@fontsource/ibm-plex-sans-arabic/600.css'
import '@fontsource/ibm-plex-sans-arabic/700.css'
import { createRoot } from 'react-dom/client'
import BoardPage from './features/board/BoardPage'
import './index.css'

createRoot(document.getElementById('root')!).render(<BoardPage />)
