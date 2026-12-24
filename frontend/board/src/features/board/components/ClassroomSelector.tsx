import type { ClassroomDto } from '../api/classroomApi'

function navigateToClassroom(classroomId: string) {
  const url = new URL(window.location.href)
  url.searchParams.set('classroomId', classroomId)
  window.location.assign(url.toString())
}

interface Props {
  classrooms: ClassroomDto[]
  isLoading: boolean
  errorMessage: string | null
}

export default function ClassroomSelector({ classrooms, isLoading, errorMessage }: Props) {
  return (
    <section
      aria-labelledby='classroom-picker-title'
      className='overflow-hidden rounded-2xl border border-border/60 bg-popover shadow-xs'
    >
      <header className='flex items-center justify-between gap-4 border-b border-border/60 px-6 py-4'>
        <h2 id='classroom-picker-title' className='m-0 text-sm font-semibold text-foreground'>
          Available classrooms
        </h2>
        {!isLoading && !errorMessage && classrooms.length > 0 && (
          <span className='text-xs font-medium text-muted-foreground tabular-nums'>
            {classrooms.length}
          </span>
        )}
      </header>

      {isLoading ? (
        <div className='divide-y divide-border/50' aria-label='Loading classrooms'>
          {[0, 1, 2].map((item) => (
            <div key={item} className='px-6 py-4'>
              <div className='h-4 w-2/3 animate-pulse rounded bg-muted/60' />
            </div>
          ))}
        </div>
      ) : errorMessage ? (
        <p
          role='alert'
          className='m-4 rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive'
        >
          {errorMessage}
        </p>
      ) : classrooms.length === 0 ? (
        <p className='px-6 py-10 text-center text-sm text-muted-foreground'>
          No classrooms available.
        </p>
      ) : (
        <ul className='m-0 max-h-[380px] list-none divide-y divide-border/50 overflow-y-auto p-0'>
          {classrooms.map((classroom) => (
            <li key={classroom.id}>
              <button
                type='button'
                onClick={() => navigateToClassroom(classroom.id)}
                className='flex w-full cursor-pointer items-center justify-between gap-4 border-0 bg-transparent px-6 py-4 text-start transition-colors hover:bg-background focus-visible:bg-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset'
              >
                <span className='truncate text-sm font-semibold text-foreground'>
                  {classroom.name}
                </span>
                <span className='shrink-0 text-xs font-medium text-muted-foreground'>
                  {classroom.gradeLevelEnum}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
