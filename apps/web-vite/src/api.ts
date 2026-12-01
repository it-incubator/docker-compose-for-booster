// Baked into the bundle at build time (see Dockerfile ARG VITE_API_URL).
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4100'

export type Task = { id: number; title: string; done: boolean; boardId: number }
export type Board = { id: number; title: string; tasks: Task[] }

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })
  if (!res.ok) throw new Error(`${init?.method ?? 'GET'} ${path} failed: ${res.status}`)
  return res.status === 204 ? (undefined as T) : res.json()
}

export const api = {
  getBoards: () => request<Board[]>('/boards'),
  createBoard: (title: string) =>
    request<Board>('/boards', { method: 'POST', body: JSON.stringify({ title }) }),
  deleteBoard: (id: number) => request<void>(`/boards/${id}`, { method: 'DELETE' }),
  addTask: (boardId: number, title: string) =>
    request<Task>(`/boards/${boardId}/tasks`, { method: 'POST', body: JSON.stringify({ title }) }),
  setTaskDone: (id: number, done: boolean) =>
    request<Task>(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify({ done }) }),
  deleteTask: (id: number) => request<void>(`/tasks/${id}`, { method: 'DELETE' }),
}
