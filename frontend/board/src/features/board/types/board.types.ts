export interface LessonChunk {
  id: string
  orderIndex: number
  pageNumber: number
  boardText: string
  imageUrl: string | null
}

export interface ActiveSession {
  sessionId: string
  classroomId: string
  lessonTitle: string
  currentChunkIndex: number
  totalChunks: number
  isRobotSpeaking: boolean
  currentChunk: LessonChunk
}

export interface ChunkChangedEvent {
  sessionId: string
  currentChunkIndex: number
  totalChunks: number
  isRobotSpeaking: boolean
  chunk: LessonChunk
}

export interface RobotStatusChangedEvent {
  sessionId: string
  isRobotSpeaking: boolean
}

export interface SessionEndedEvent {
  sessionId: string
}

export type ConnectionStatus = 'connected' | 'reconnecting' | 'disconnected'
