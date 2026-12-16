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

const STATUS_COLOR: Record<ConnectionStatus, string> = {
  connected: 'bg-emerald-500',
  reconnecting: 'bg-amber-400 animate-pulse',
  disconnected: 'bg-slate-400',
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

  return (
    <div className='relative h-full w-full bg-[#F8FAFC]'>
      {pageChunks.length === 0 ? (
        <IdleScreen classroomId={classroomId} />
      ) : (
        <SlideDisplay chunks={pageChunks} />
      )}
      <div className='absolute right-5 bottom-2 z-20 flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 shadow-sm'>
        <span className={`h-2 w-2 rounded-full ${STATUS_COLOR[connectionStatus]}`} />
        {STATUS_LABEL[connectionStatus]}
      </div>
    </div>
  )
}
