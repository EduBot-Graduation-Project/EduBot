import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import './index.css'
import { queryClient } from './shared/lib/queryClient'
import BoardPage from './features/board/BoardPage'

// classroomId from URL: /?classroomId=...  (or /<classroomId>)
const params = new URLSearchParams(window.location.search)
const classroomId = params.get('classroomId') ?? window.location.pathname.replace(/^\/+/, '')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BoardPage classroomId={classroomId} />
    </QueryClientProvider>
  </StrictMode>,
)
