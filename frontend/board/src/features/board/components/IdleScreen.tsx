import RobotMascot from './RobotMascot'

interface Props {
  classroomId: string
}

export default function IdleScreen({ classroomId }: Props) {
  return (
    <div className="board-bg relative flex h-full w-full flex-col items-center justify-center overflow-hidden text-slate-800">
      <div className="board-dots absolute inset-0" />
      <div className="float-a absolute -left-32 top-1/4 h-[32rem] w-[32rem] rounded-full bg-sky-300/40 blur-3xl" />
      <div className="float-b absolute -right-24 bottom-0 h-[36rem] w-[36rem] rounded-full bg-pink-300/40 blur-3xl" />
      <div className="float-a absolute right-1/4 top-0 h-[24rem] w-[24rem] rounded-full bg-yellow-200/50 blur-3xl" />

      <div className="fade-up relative flex flex-col items-center">
        <div className="relative mb-4 flex items-center justify-center">
          <span className="ring absolute h-72 w-72 rounded-full border-4 border-sky-400/60" />
          <span className="ring absolute h-72 w-72 rounded-full border-4 border-violet-400/50" style={{ animationDelay: '1.2s' }} />
          <RobotMascot className="h-80 w-80 drop-shadow-xl" />
        </div>

        <h1 className="text-[9rem] font-black leading-none tracking-tight text-slate-800">
          Edu<span className="gradient-text">Bot</span>
        </h1>

        <div className="card mt-10 rounded-full px-10 py-3 text-3xl font-medium text-slate-500">
          Classroom{' '}
          <span className="font-black text-sky-600">{classroomId || '—'}</span>
        </div>

        <p className="mt-14 text-4xl font-bold text-slate-700">
          Waiting for teacher to start the lesson...
        </p>
      </div>
    </div>
  )
}

