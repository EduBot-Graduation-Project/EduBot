import { useEffect } from 'react'
import { buildHubConnection } from '../../../shared/lib/signalrClient'
import { useBoardStore } from '../store/useBoardStore'
import type {
  ActiveSession,
  ChunkChangedEvent,
  RobotStatusChangedEvent,
  SessionEndedEvent,
} from '../types/board.types'

export function useBoardSignalR(classroomId: string, onReconnected: () => void) {
  useEffect(() => {
    if (!classroomId) return

    const { setSession, applyChunkChanged, setRobotSpeaking, endSession, setConnectionStatus } =
      useBoardStore.getState()

    const connection = buildHubConnection()
    let disposed = false

    connection.on('SessionStarted', (p: ActiveSession) => setSession(p))
    connection.on('ChunkChanged', (p: ChunkChangedEvent) => applyChunkChanged(p))
    connection.on('RobotStatusChanged', (p: RobotStatusChangedEvent) =>
      setRobotSpeaking(p.sessionId, p.isRobotSpeaking),
    )
    connection.on('SessionEnded', (p: SessionEndedEvent) => endSession(p.sessionId))

    connection.onreconnecting(() => setConnectionStatus('reconnecting'))
    connection.onreconnected(async () => {
      setConnectionStatus('connected')
      try {
        await connection.invoke('JoinClassroom', classroomId)
      } catch (err) {
        console.error('JoinClassroom failed after reconnect', err)
      }
      onReconnected()
    })
    connection.onclose(() => setConnectionStatus('disconnected'))

    const start = async () => {
      try {
        await connection.start()
        if (disposed) return
        setConnectionStatus('connected')
        await connection.invoke('JoinClassroom', classroomId)
      } catch (err) {
        console.error('SignalR start failed', err)
        if (!disposed) setConnectionStatus('disconnected')
      }
    }
    void start()

    return () => {
      disposed = true
      void (async () => {
        try {
          if (connection.state === 'Connected') {
            await connection.invoke('LeaveClassroom', classroomId)
          }
        } catch {
          // ignore
        }
        await connection.stop()
      })()
    }
  }, [classroomId, onReconnected])
}
