import { get } from '../../../shared/lib/apiClient'

export interface ClassroomDto {
  id: string
  name: string
  gradeLevelEnum: string
}

export async function getClassrooms(): Promise<ClassroomDto[]> {
  const response = await get<ClassroomDto[]>('/api/classrooms')
  if (response.data === null) {
    throw new Error('No classrooms were returned.')
  }
  return response.data
}
