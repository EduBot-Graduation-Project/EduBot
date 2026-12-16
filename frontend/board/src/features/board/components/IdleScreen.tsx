import { useEffect, useState } from 'react'
import ClassroomSelector from './ClassroomSelector'
import { getClassrooms, type ClassroomDto } from '../api/classroomApi'

interface Props {
  classroomId: string
}

export default function IdleScreen({ classroomId }: Props) {
  const [classrooms, setClassrooms] = useState<ClassroomDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    void getClassrooms()
      .then((classrooms) => {
        if (!active) return
        setClassrooms(classrooms)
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

  const classroomName = classrooms.find((classroom) => classroom.id === classroomId)?.name
  const leaveClassroom = () => {
    const url = new URL(window.location.href)
    url.searchParams.delete('classroomId')
    window.location.assign(url.toString())
  }

  return (
    <div className='flex h-full w-full items-center justify-center bg-[#F8FAFC] px-6 text-slate-800'>
      <section className='relative flex w-full max-w-lg flex-col items-center rounded-2xl border border-slate-200 bg-white px-10 py-12 text-center shadow-sm'>
        {classroomId && (
          <button
            type='button'
            onClick={leaveClassroom}
            className='absolute top-3 left-4 cursor-pointer border-0 bg-transparent p-1 text-[13px] text-slate-500 transition hover:text-slate-700'
          >
            <span aria-hidden='true'>←</span> Leave classroom
          </button>
        )}
        <h1 className='text-3xl font-bold tracking-tight text-[#0F172A]'>EduBot</h1>

        <div className='mt-6 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-600'>
          Classroom:{' '}
          {classroomName ?? (classroomId || 'Not Assigned')}
        </div>
        {errorMessage && (
          <p role='alert' className='mt-3 text-sm text-red-700'>
            Could not load classrooms: {errorMessage}
          </p>
        )}

        {!classroomId && (
          <ClassroomSelector
            classrooms={classrooms}
            isLoading={isLoading}
            errorMessage={errorMessage}
          />
        )}

        <div className='mt-8'>
          <p className='text-lg font-semibold text-[#334155]'>Ready for the next lesson</p>
          <p className='mt-2 text-sm text-slate-500'>
            Waiting for the operator to start the session...
          </p>
        </div>
      </section>

    </div>
  )
}
