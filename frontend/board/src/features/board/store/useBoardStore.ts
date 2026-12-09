import { create } from 'zustand'
import type {
  ActiveSession,
  ChunkChangedEvent,
  ConnectionStatus,
} from '../types/board.types'

interface BoardState {
  session: ActiveSession | null
  connectionStatus: ConnectionStatus
  setSession: (session: ActiveSession | null) => void
  applyChunkChanged: (e: ChunkChangedEvent) => void
  setRobotSpeaking: (sessionId: string, speaking: boolean) => void
  endSession: (sessionId: string) => void
  setConnectionStatus: (status: ConnectionStatus) => void
}

export const useBoardStore = create<BoardState>((set) => ({
  session: null,
  connectionStatus: 'disconnected',

  setSession: (session) => set({ session }),

  applyChunkChanged: (e) =>
    set((state) => {
      if (!state.session || state.session.sessionId !== e.sessionId) return state
      return {
        session: {
          ...state.session,
          currentChunk: e.chunk,
          currentChunkIndex: e.currentChunkIndex,
          totalChunks: e.totalChunks,
          isRobotSpeaking: e.isRobotSpeaking,
        },
      }
    }),

  setRobotSpeaking: (sessionId, speaking) =>
    set((state) => {
      if (!state.session || state.session.sessionId !== sessionId) return state
      return { session: { ...state.session, isRobotSpeaking: speaking } }
    }),

  endSession: (sessionId) =>
    set((state) =>
      state.session && state.session.sessionId === sessionId ? { session: null } : state,
    ),

  setConnectionStatus: (connectionStatus) => set({ connectionStatus }),
}))
