import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { api, type Board } from './api'

const BOARDS_KEY = ['boards']

function useInvalidatingMutation<TVars>(fn: (vars: TVars) => Promise<unknown>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: BOARDS_KEY }),
  })
}

function TitleForm({
  placeholder,
  button,
  testIds,
  onSubmit,
}: {
  placeholder: string
  button: string
  testIds: { input: string; button: string }
  onSubmit: (title: string) => void
}) {
  const [title, setTitle] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    onSubmit(trimmed)
    setTitle('')
  }
  return (
    <form onSubmit={submit} className="row">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={placeholder}
        data-testid={testIds.input}
      />
      <button type="submit" data-testid={testIds.button}>{button}</button>
    </form>
  )
}

function BoardCard({ board }: { board: Board }) {
  const deleteBoard = useInvalidatingMutation((id: number) => api.deleteBoard(id))
  const addTask = useInvalidatingMutation((v: { id: number; title: string }) =>
    api.addTask(v.id, v.title),
  )
  const toggle = useInvalidatingMutation((v: { id: number; done: boolean }) =>
    api.setTaskDone(v.id, v.done),
  )
  const deleteTask = useInvalidatingMutation((id: number) => api.deleteTask(id))

  return (
    <article className="card" data-testid="board">
      <header>
        <h2 data-testid="board-title">{board.title}</h2>
        <button className="link danger" onClick={() => deleteBoard.mutate(board.id)} data-testid="delete-board-button">
          Delete board
        </button>
      </header>

      <ul>
        {board.tasks.map((task) => (
          <li key={task.id} data-testid="task">
            <label>
              <input
                type="checkbox"
                checked={task.done}
                onChange={() => toggle.mutate({ id: task.id, done: !task.done })}
                data-testid="toggle-task-checkbox"
              />
              <span className={task.done ? 'done' : ''} data-testid="task-title">{task.title}</span>
            </label>
            <button className="link" onClick={() => deleteTask.mutate(task.id)} data-testid="delete-task-button">
              Remove
            </button>
          </li>
        ))}
      </ul>

      <TitleForm
        placeholder="Add a task"
        button="Add"
        testIds={{ input: 'task-title-input', button: 'add-task-button' }}
        onSubmit={(title) => addTask.mutate({ id: board.id, title })}
      />
    </article>
  )
}

export default function App() {
  const boards = useQuery({ queryKey: BOARDS_KEY, queryFn: api.getBoards })
  const createBoard = useInvalidatingMutation((title: string) => api.createBoard(title))

  return (
    <div className="page">
      <h1>Task boards</h1>
      <p className="subtitle">Vite · React · TanStack Query</p>

      <TitleForm
        placeholder="New board title"
        button="Create board"
        testIds={{ input: 'board-title-input', button: 'create-board-button' }}
        onSubmit={(title) => createBoard.mutate(title)}
      />

      {boards.isPending && <p className="muted">Loading…</p>}
      {boards.isError && <p className="error" data-testid="error">Could not load boards.</p>}
      {boards.data?.length === 0 && <p className="muted" data-testid="empty-state">No boards yet.</p>}

      <div className="cards">
        {boards.data?.map((board) => <BoardCard key={board.id} board={board} />)}
      </div>
    </div>
  )
}
