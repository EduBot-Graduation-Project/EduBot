import { useEffect, useState } from 'react'
import { BrandLogo } from '../../../shared/components/BrandLogo'
import { getClassrooms, type ClassroomDto } from '../api/classroomApi'
import ClassroomSelector from './ClassroomSelector'

interface Props {
  classroomId: string
}

function useLiveClock() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15_000)
    return () => window.clearInterval(timer)
  }, [])

  return now
}

export default function IdleScreen({ classroomId }: Props) {
  const [classrooms, setClassrooms] = useState<ClassroomDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const now = useLiveClock()

  useEffect(() => {
    let active = true
    void getClassrooms()
      .then((result) => {
        if (!active) return
        setClassrooms(result)
      })
      .catch((error: unknown) => {
        if (!active) return
        setErrorMessage(error instanceof Error ? error.message : 'Unable to load classrooms.')
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const selectedClassroom = classrooms.find((classroom) => classroom.id === classroomId)
  const formattedTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  const formattedDate = now.toLocaleDateString([], {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  const leaveClassroom = () => {
    const url = new URL(window.location.href)
    url.searchParams.delete('classroomId')
    window.location.assign(url.toString())
  }

  return (
    <div className='flex h-full w-full flex-col overflow-hidden bg-background text-foreground'>
      <header className='flex h-16 shrink-0 items-center justify-between px-6 lg:px-10'>
        <BrandLogo />
        {!classroomId && (
          <time className='text-sm font-medium text-muted-foreground tabular-nums'>
            {formattedTime} · {formattedDate}
          </time>
        )}
      </header>

      <main className='flex min-h-0 flex-1 items-center px-6 py-4 lg:px-10'>
        <div className='mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-[1.3fr_1fr] lg:gap-16'>
          {classroomId ? (
            <>
              <section className='min-w-0'>
                <p className='flex items-center gap-2 text-sm font-medium text-muted-foreground'>
                  <span className='h-2 w-2 rounded-full bg-primary' />
                  Ready for the next lesson
                </p>

                <h1
                  dir='auto'
                  className='mt-4 text-4xl leading-[1.08] font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl'
                >
                  {selectedClassroom?.name ?? (isLoading ? 'Loading...' : classroomId)}
                </h1>

                <p className='mt-5 max-w-md text-base text-muted-foreground sm:text-lg'>
                  Waiting for the operator to start the session.
                </p>

                {errorMessage && (
                  <p
                    role='alert'
                    className='mt-6 max-w-md rounded-lg bg-destructive/10 px-4 py-2.5 text-sm text-destructive'
                  >
                    Could not load classrooms: {errorMessage}
                  </p>
                )}
              </section>

              <aside className='rounded-2xl border border-border bg-popover p-8 shadow-xs lg:p-10'>
                <p className='text-5xl font-semibold tracking-tight text-foreground tabular-nums lg:text-6xl'>
                  {formattedTime}
                </p>
                <time className='mt-2 block text-sm font-medium text-muted-foreground'>
                  {formattedDate}
                </time>

                <div className='my-6 border-t border-border' />

                <dl className='m-0 space-y-3 text-sm'>
                  {selectedClassroom && (
                    <div className='flex items-center justify-between gap-4'>
                      <dt className='text-muted-foreground'>Grade</dt>
                      <dd className='m-0 font-medium text-foreground'>
                        {selectedClassroom.gradeLevelEnum}
                      </dd>
                    </div>
                  )}
                  <div className='flex items-center justify-between gap-4'>
                    <dt className='text-muted-foreground'>Display</dt>
                    <dd className='m-0 font-medium text-foreground'>Smart Board</dd>
                  </div>
                </dl>

                <div className='mt-6 border-t border-border pt-5'>
                  <button
                    type='button'
                    onClick={leaveClassroom}
                    className='flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-transparent px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-destructive/30 hover:bg-destructive/10 hover:text-destructive active:border-destructive/30 active:bg-destructive/10 active:text-destructive'
                  >
                    <span aria-hidden='true'>←</span>
                    <span>Leave classroom</span>
                  </button>
                </div>
              </aside>
            </>
          ) : (
            <>
              <section className='min-w-0'>
                <h1 className='mt-3 text-4xl leading-[1.08] font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl'>
                  Link this board
                </h1>
                <p className='mt-4 max-w-md text-base text-muted-foreground sm:text-lg'>
                  Choose a classroom so live slides appear here automatically once a session starts.
                </p>
              </section>

              <ClassroomSelector
                classrooms={classrooms}
                isLoading={isLoading}
                errorMessage={errorMessage}
              />
            </>
          )}
        </div>
      </main>
    </div>
  )
}
