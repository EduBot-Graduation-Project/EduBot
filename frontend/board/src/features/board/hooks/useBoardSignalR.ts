import { useEffect } from 'react'
import { buildHubConnection } from '../../../shared/lib/signalrClient'
import type { ClassroomChunkDto, ConnectionStatus } from '../types/board.types'

export function useBoardSignalR(
  classroomId: string,
  onChunkDelivered: (chunk: ClassroomChunkDto) => void,
  onSessionEnded: (sessionId: string) => void,
  onConnectionStatusChange?: (status: ConnectionStatus) => void,
) {
  useEffect(() => {
    if (!classroomId) {
      onConnectionStatusChange?.('disconnected')
      return
    }

    const connection = buildHubConnection()
    let disposed = false

    connection.on('DeliverChunk', (chunk: ClassroomChunkDto) => onChunkDelivered(chunk))
    connection.on('SessionEnded', (sessionId: string) => onSessionEnded(sessionId))

    connection.onreconnecting(() => onConnectionStatusChange?.('reconnecting'))
    connection.onreconnected(async () => {
      try {
        await connection.invoke('JoinClassroom', classroomId)
        onConnectionStatusChange?.('connected')
      } catch (error) {
        console.error('JoinClassroom failed after reconnect', error)
        onConnectionStatusChange?.('disconnected')
      }
    })
    connection.onclose(() => onConnectionStatusChange?.('disconnected'))

    const start = async () => {
      try {
        await connection.start()
        if (disposed) return
        await connection.invoke('JoinClassroom', classroomId)
        if (!disposed) onConnectionStatusChange?.('connected')
      } catch (error) {
        console.error('SignalR start or JoinClassroom failed', error)
        if (!disposed) onConnectionStatusChange?.('disconnected')
      }
    }
    void start()

    return () => {
      disposed = true
      void connection.stop()
    }
  }, [classroomId, onChunkDelivered, onSessionEnded, onConnectionStatusChange])
}
