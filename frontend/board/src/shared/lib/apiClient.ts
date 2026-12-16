import axios from 'axios'
import type { ApiResponse } from '../types/api'

export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5019'

const http = axios.create({ baseURL: API_BASE_URL })

export class ApiError extends Error {
  readonly errors: string[]
  constructor(message: string, errors: string[] | null) {
    super(message)
    this.name = 'ApiError'
    this.errors = errors ?? []
  }
}

export async function get<T>(url: string): Promise<ApiResponse<T>> {
  const res = await http.get<ApiResponse<T>>(url)
  if (!res.data.isSuccess) {
    throw new ApiError(res.data.message, res.data.errors)
  }
  return res.data
}
