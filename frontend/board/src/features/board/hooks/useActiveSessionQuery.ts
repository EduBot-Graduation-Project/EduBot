import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { get } from '../../../shared/lib/apiClient'
import type { ActiveSession } from '../types/board.types'
import { useBoardStore } from '../store/useBoardStore'

async function fetchActiveSession(classroomId: string): Promise<ActiveSession | null> {
  const res = await get<ActiveSession | null>(`/api/sessions/active/${classroomId}`)
  return res.data
}

export function useActiveSessionQuery(classroomId: string) {
  const setSession = useBoardStore((s) => s.setSession)

  const query = useQuery({
    queryKey: ['activeSession', classroomId],
    queryFn: () => fetchActiveSession(classroomId),
    enabled: classroomId.length > 0,
  })

  // Push the result into the store; the UI reads only from the store.
  useEffect(() => {
    if (query.data !== undefined) setSession(query.data)
  }, [query.data, setSession])

  return query
}
