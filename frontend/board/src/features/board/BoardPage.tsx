import { useCallback, useState } from 'react'
import IdleScreen from './components/IdleScreen'
import SlideDisplay from './components/SlideDisplay'
import { useBoardSignalR } from './hooks/useBoardSignalR'
import type { ClassroomChunkDto, ConnectionStatus } from './types/board.types'

const STATUS_LABEL: Record<ConnectionStatus, string> = {
  connected: 'Connected',
  reconnecting: 'Reconnecting...',
  disconnected: 'Disconnected',
}

const STATUS_DOT_COLOR: Record<ConnectionStatus, string> = {
  connected: 'bg-emerald-500',
  reconnecting: 'bg-amber-500 animate-pulse',
  disconnected: 'bg-muted-foreground/60',
}

export default function BoardPage() {
  const classroomId = new URLSearchParams(window.location.search).get('classroomId') ?? ''

  const [pageChunks, setPageChunks] = useState<ClassroomChunkDto[]>([])
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected')

  const handleChunkDelivered = useCallback((chunk: ClassroomChunkDto) => {
    setPageChunks((prev) => {
      if (
        prev.length === 0 ||
        prev[0].sessionId !== chunk.sessionId ||
        prev[0].pageNumber !== chunk.pageNumber
      ) {
        return [chunk]
      }

      return [...prev, chunk]
    })
  }, [])

  const handleSessionEnded = useCallback((_sessionId: string) => {
    setPageChunks([])
  }, [])

  const handleConnectionStatusChange = useCallback((status: ConnectionStatus) => {
    setConnectionStatus(status)
  }, [])

  useBoardSignalR(
    classroomId,
    handleChunkDelivered,
    handleSessionEnded,
    handleConnectionStatusChange,
  )

  const isIdle = pageChunks.length === 0
  const showStatus = isIdle || connectionStatus !== 'connected'

  return (
    <div className='relative h-full w-full bg-background text-foreground'>
      {isIdle ? <IdleScreen classroomId={classroomId} /> : <SlideDisplay chunks={pageChunks} />}

      {showStatus && (
        <div
          aria-live='polite'
          className={
            isIdle
              ? 'pointer-events-none absolute right-6 bottom-0 z-10 flex h-12 items-center gap-2 text-xs font-medium text-muted-foreground lg:right-10'
              : 'pointer-events-none absolute right-6 bottom-4 z-10 flex items-center gap-2 rounded-full border border-border bg-popover px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm lg:right-10'
          }
        >
          <span className={`h-2 w-2 rounded-full ${STATUS_DOT_COLOR[connectionStatus]}`} />
          {STATUS_LABEL[connectionStatus]}
        </div>
      )}
    </div>
  )
}
