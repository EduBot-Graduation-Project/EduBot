import ReactMarkdown from "react-markdown";
import type { ClassroomChunkDto } from "../types/board.types";
import { useEffect, useRef } from "react";

interface Props {
  chunks: ClassroomChunkDto[];
}

export default function SlideDisplay({ chunks }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  const activeChunk = chunks[chunks.length - 1];
  const firstChunk = chunks[0];

  useEffect(() => {
    if (chunks.length <= 1) return;
    if (ref.current === null) return;

    ref.current.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [chunks.length, firstChunk.sessionId, firstChunk.pageNumber]);

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-slate-50 text-slate-800">
      <header className="flex h-20 shrink-0 items-center justify-between gap-6 px-8 pr-28">
        <div className="flex min-w-0 items-center gap-5">
          <div className="shrink-0 text-xl font-bold tracking-tight text-slate-900">
            EduBot
          </div>
          <span className="h-7 w-px shrink-0 bg-slate-200" />
          <h1 className="truncate text-2xl font-semibold text-slate-900">
            {activeChunk.pageTitle ?? "Lecture Slide"}
          </h1>
        </div>
        <span className="shrink-0 text-sm font-medium text-slate-500">
          Slide {activeChunk.pageNumber}
        </span>
      </header>

      <main
        key={`${firstChunk.sessionId}-${firstChunk.pageNumber}`}
        className="min-h-0 flex-1 overflow-y-auto px-8 py-6"
      >
        <div
          className="mx-auto w-full max-w-5xl rounded-xl border border-slate-200 bg-white px-14 py-12 shadow-sm"
          dir="auto"
        >
          <div className="board-md space-y-5">
            {chunks.map((chunk, index) => (
              <div
                key={`${chunk.sessionId}-${chunk.pageNumber}-${index}`}
                className={
                  index > 0 ? "chunk-reveal scroll-mt-6" : "scroll-mt-6"
                }
                ref={index === chunks.length - 1 ? ref : null}
              >
                <ReactMarkdown>{chunk.boardText}</ReactMarkdown>
              </div>
            ))}
          </div>
        </div>
      </main>

      <footer className="flex h-11 shrink-0 items-center border-t border-slate-200 bg-white px-8">
        <span className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
          Explaining...
        </span>
      </footer>
    </div>
  );
}
