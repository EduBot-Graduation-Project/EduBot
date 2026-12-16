export type ChunkTypeEnum = 'Text' | 'Equation' | 'Diagram' | 'Image'
export type EmotionTypeEnum = 'Neutral' | 'Curiosity' | 'Surprise' | 'Encouragement'
export type ConnectionStatus = 'connected' | 'reconnecting' | 'disconnected'

export interface ClassroomChunkDto {
  boardText: string
  audioUrl: string
  imageUrl: string
  chunkTypeEnum: ChunkTypeEnum
  emotionTypeEnum: EmotionTypeEnum
  sessionId: string
  pageNumber: number
  pageTitle: string | null
}
