// Server-side only: the browser never talks to the API in this app.
// Inside docker compose this is http://api:3000 (service name), set via env.
const API_URL = process.env.API_URL ?? "http://localhost:4100";

export type Task = { id: number; title: string; done: boolean; boardId: number };
export type Board = { id: number; title: string; tasks: Task[] };

export async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(`${API_URL}${path}`, { cache: "no-store", ...init });
  if (!res.ok) throw new Error(`API ${init?.method ?? "GET"} ${path} failed: ${res.status}`);
  return res;
}

export async function getBoards(): Promise<Board[]> {
  return (await apiFetch("/boards")).json();
}
