import { useCallback } from 'react'
import { useBoardStore } from './store/useBoardStore'
import { useActiveSessionQuery } from './hooks/useActiveSessionQuery'
import { useBoardSignalR } from './hooks/useBoardSignalR'
import IdleScreen from './components/IdleScreen'
import SlideDisplay from './components/SlideDisplay'
import type { ConnectionStatus } from './types/board.types'

interface Props {
  classroomId: string
}

const STATUS_LABEL: Record<ConnectionStatus, string> = {
  connected: 'Connected',
  reconnecting: 'Reconnecting...',
  disconnected: 'Disconnected',
}

const STATUS_COLOR: Record<ConnectionStatus, string> = {
  connected: 'bg-emerald-500 shadow-[0_0_12px_#10b981]',
  reconnecting: 'bg-amber-400 shadow-[0_0_12px_#fbbf24] animate-pulse',
  disconnected: 'bg-red-500 shadow-[0_0_12px_#ef4444]',
}

export default function BoardPage({ classroomId }: Props) {
  const session = useBoardStore((s) => s.session)
  const status = useBoardStore((s) => s.connectionStatus)
  const { refetch } = useActiveSessionQuery(classroomId)

  const handleReconnected = useCallback(() => {
    void refetch()
  }, [refetch])

  useBoardSignalR(classroomId, handleReconnected)

  return (
    <div className="relative h-full w-full">
      {session ? <SlideDisplay session={session} /> : <IdleScreen classroomId={classroomId} />}
      <div className="card absolute right-8 top-8 z-10 flex items-center gap-3 rounded-full px-6 py-2.5 text-xl font-bold text-slate-600">
        <span className={`h-3 w-3 rounded-full ${STATUS_COLOR[status]}`} />
        {STATUS_LABEL[status]}
      </div>
    </div>
  )
}

