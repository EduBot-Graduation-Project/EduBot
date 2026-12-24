import { useEffect, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import type { ClassroomChunkDto } from '../types/board.types'

interface Props {
  chunks: ClassroomChunkDto[]
}

export default function SlideDisplay({ chunks }: Props) {
  const activeChunkRef = useRef<HTMLDivElement | null>(null)
  const activeChunk = chunks[chunks.length - 1]
  const firstChunk = chunks[0]
  const formattedSlideNumber = String(activeChunk.pageNumber).padStart(2, '0')

  useEffect(() => {
    if (chunks.length <= 1) return
    if (activeChunkRef.current === null) return

    activeChunkRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [chunks.length, firstChunk.sessionId, firstChunk.pageNumber])

  return (
    <div className='flex h-full w-full flex-col overflow-hidden bg-background px-6 py-4 text-foreground sm:px-10 sm:py-6 lg:px-16 lg:py-8'>
      <article className='mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-popover shadow-xs'>
        <header
          dir='auto'
          className='flex shrink-0 items-center justify-between gap-6 border-b border-border px-8 py-5 sm:px-12 lg:px-16 lg:py-6'
        >
          <h1 className='line-clamp-2 min-w-0 text-2xl leading-tight font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl'>
            {activeChunk.pageTitle ?? 'Lecture Slide'}
          </h1>
          <p className='shrink-0 whitespace-nowrap text-xs font-semibold tracking-widest text-primary uppercase tabular-nums'>
            <span dir='ltr'>Slide {formattedSlideNumber}</span>
          </p>
        </header>

        <main
          key={`${firstChunk.sessionId}-${firstChunk.pageNumber}`}
          className='min-h-0 flex-1 overflow-y-auto px-8 py-7 sm:px-12 lg:px-16 lg:py-9'
        >
          <div className='space-y-2'>
            {chunks.map((chunk, index) => {
              const isLatest = index === chunks.length - 1
              const chunkStateClass = isLatest
                ? 'border-s-primary bg-primary/10 opacity-100'
                : 'border-s-border bg-transparent opacity-80'

              return (
                <div
                  key={`${chunk.sessionId}-${chunk.pageNumber}-${index}`}
                  ref={isLatest ? activeChunkRef : null}
                  dir='auto'
                  className={[
                    'scroll-mt-8 rounded-e-lg border-s-4 px-5 py-4 transition-[opacity,background-color,border-color] duration-300',
                    isLatest ? 'chunk-reveal' : '',
                    chunkStateClass,
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <div className='board-md'>
                    <ReactMarkdown>{chunk.boardText}</ReactMarkdown>
                  </div>
                </div>
              )
            })}
          </div>
        </main>
      </article>
    </div>
  )
}
