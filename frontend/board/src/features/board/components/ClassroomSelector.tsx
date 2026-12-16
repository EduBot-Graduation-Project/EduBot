import { useState } from 'react'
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
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <button
        type='button'
        onClick={() => setIsOpen(true)}
        className='mt-5 cursor-pointer rounded-full border border-slate-300 bg-slate-50 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100'
      >
        Choose Classroom
      </button>

      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className='fixed inset-0 z-20 flex items-center justify-center bg-slate-900/45 p-6'
        >
          <section
            role='dialog'
            aria-modal='true'
            aria-labelledby='classroom-picker-title'
            onClick={(event) => event.stopPropagation()}
            className='max-h-[80vh] w-full max-w-[480px] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 text-slate-800 shadow-[0_20px_50px_rgba(15,23,42,0.2)]'
          >
            <header className='flex items-center justify-between'>
              <h2 id='classroom-picker-title' className='m-0 text-xl font-semibold text-slate-900'>
                Choose Classroom
              </h2>
              <button
                type='button'
                aria-label='Close classroom picker'
                onClick={() => setIsOpen(false)}
                className='cursor-pointer border-0 bg-transparent text-2xl leading-none text-slate-500 transition hover:text-slate-700'
              >
                ×
              </button>
            </header>

            {isLoading ? (
              <p className='mt-6 text-sm text-slate-500'>Loading classrooms...</p>
            ) : errorMessage ? (
              <p role='alert' className='mt-6 text-sm text-red-700'>
                {errorMessage}
              </p>
            ) : classrooms.length === 0 ? (
              <p className='mt-6 text-sm text-slate-500'>No classrooms available.</p>
            ) : (
              <ul className='mt-6 grid list-none gap-2 p-0'>
                {classrooms.map((classroom) => (
                  <li key={classroom.id}>
                    <button
                      type='button'
                      onClick={() => navigateToClassroom(classroom.id)}
                      className='w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-left text-slate-700 transition hover:border-slate-300 hover:bg-slate-100'
                    >
                      <strong className='block font-semibold text-slate-900'>{classroom.name}</strong>
                      <span className='mt-1 block text-sm text-slate-500'>
                        {classroom.gradeLevelEnum}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </>
  )
}
