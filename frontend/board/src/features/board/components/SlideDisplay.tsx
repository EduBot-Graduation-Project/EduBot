import ReactMarkdown from 'react-markdown'
import { API_BASE_URL } from '../../../shared/lib/apiClient'
import RobotMascot from './RobotMascot'
import type { ActiveSession } from '../types/board.types'

interface Props {
  session: ActiveSession
}

export default function SlideDisplay({ session }: Props) {
  const { lessonTitle, currentChunk, currentChunkIndex, totalChunks, isRobotSpeaking } = session
  const imageSrc = currentChunk.imageUrl ? `${API_BASE_URL}${currentChunk.imageUrl}` : null
  const progress = totalChunks > 0 ? ((currentChunkIndex + 1) / totalChunks) * 100 : 0

  const text = (
    <div className="board-md">
      <ReactMarkdown>{currentChunk.boardText}</ReactMarkdown>
    </div>
  )

  return (
    <div className="board-bg relative flex h-full w-full flex-col overflow-hidden text-slate-800">
      <div className="board-dots absolute inset-0" />
      <div className="float-a absolute -left-40 top-1/3 h-[30rem] w-[30rem] rounded-full bg-sky-300/30 blur-3xl" />
      <div className="float-b absolute -right-32 bottom-10 h-[32rem] w-[32rem] rounded-full bg-pink-300/30 blur-3xl" />

      <header className="relative flex items-center justify-between gap-8 px-16 pb-5 pt-10 pr-80">
        <div className="flex min-w-0 items-center gap-6">
          <div className="text-4xl font-black tracking-tight text-slate-800">
            Edu<span className="gradient-text">Bot</span>
          </div>
          <span className="h-10 w-1 rounded-full bg-slate-300" />
          <h1 className="truncate text-5xl font-bold text-slate-800">{lessonTitle}</h1>
        </div>
        <span className="card shrink-0 rounded-full px-8 py-3 text-3xl font-semibold text-slate-600">
          Slide <span className="gradient-text font-black">{currentChunkIndex + 1}</span>
          <span className="text-slate-400"> / {totalChunks}</span>
        </span>
      </header>

      <div className="relative mx-16 h-2.5 overflow-hidden rounded-full bg-white/80 shadow-inner">
        <div
          className="h-full rounded-full bg-gradient-to-r from-sky-400 via-violet-400 to-pink-400 transition-all duration-700"
          style={{ width: `${progress}%` }}
        />
      </div>

      <main key={currentChunk.id} className="fade-up relative flex min-h-0 flex-1 px-16 py-8">
        {imageSrc ? (
          <div className="grid h-full w-full min-h-0 grid-cols-2 gap-12">
            <div className="card flex min-h-0 items-start overflow-auto rounded-[2rem] p-12">{text}</div>
            <div className="card flex min-h-0 items-center justify-center rounded-[2rem] p-6">
              <img
                src={imageSrc}
                alt={`Page ${currentChunk.pageNumber}`}
                className="max-h-full max-w-full rounded-2xl object-contain shadow-xl"
              />
            </div>
          </div>
        ) : (
          <div className="card flex h-full min-h-0 w-full items-center justify-center overflow-auto rounded-[2rem] px-24 py-12 text-center">
            <div className="max-w-6xl text-left">{text}</div>
          </div>
        )}
      </main>

      <footer className="relative flex h-32 items-center justify-end gap-8 px-16">
        {isRobotSpeaking && (
          <span className="card flex items-center gap-5 rounded-full px-8 py-3 text-3xl font-bold text-emerald-600">
            <span className="flex h-8 items-center gap-1.5">
              {[0, 0.15, 0.3, 0.45, 0.6].map((d) => (
                <span
                  key={d}
                  className="wave-bar h-8 w-1.5 rounded-full bg-emerald-500"
                  style={{ animationDelay: `${d}s` }}
                />
              ))}
            </span>
            EduBot is explaining...
          </span>
        )}
        <RobotMascot speaking={isRobotSpeaking} className="h-32 w-32" />
      </footer>
    </div>
  )
}

