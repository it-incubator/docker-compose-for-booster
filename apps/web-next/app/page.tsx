import { Suspense } from "react";
import { addTask, createBoard, deleteBoard, deleteTask, toggleTask } from "./actions";
import { getBoards } from "./api";

export default function Page() {
  return (
    <main>
      <h1>Boards</h1>
      <p className="subtitle">Next.js · server-rendered · server actions</p>

      <form action={createBoard} className="inline" data-testid="create-board-form">
        <input type="text" name="title" placeholder="New board title" required data-testid="board-title-input" />
        <button type="submit" data-testid="create-board-button">Create board</button>
      </form>

      <Suspense fallback={<p className="empty">Loading boards…</p>}>
        <BoardList />
      </Suspense>
    </main>
  );
}

async function BoardList() {
  const boards = await getBoards();

  if (boards.length === 0) {
    return <p className="empty" data-testid="empty-state">No boards yet.</p>;
  }

  return (
    <div className="grid">
      {boards.map((board) => (
        <section key={board.id} className="board" data-testid="board">
          <header>
            <h2 data-testid="board-title">{board.title}</h2>
            <form action={deleteBoard}>
              <input type="hidden" name="id" value={board.id} />
              <button type="submit" className="danger" data-testid="delete-board-button">Delete</button>
            </form>
          </header>

          <ul className="tasks">
            {board.tasks.map((task) => (
              <li key={task.id} className={`task${task.done ? " done" : ""}`} data-testid="task">
                <form action={toggleTask}>
                  <input type="hidden" name="id" value={task.id} />
                  <input type="hidden" name="done" value={String(task.done)} />
                  <button type="submit" className="ghost" data-testid="toggle-task-button">
                    {task.done ? "☑" : "☐"}
                  </button>
                </form>
                <span className="title" data-testid="task-title">{task.title}</span>
                <form action={deleteTask}>
                  <input type="hidden" name="id" value={task.id} />
                  <button type="submit" className="ghost" data-testid="delete-task-button">✕</button>
                </form>
              </li>
            ))}
          </ul>

          <form action={addTask} className="inline">
            <input type="hidden" name="boardId" value={board.id} />
            <input type="text" name="title" placeholder="New task" required data-testid="task-title-input" />
            <button type="submit" data-testid="add-task-button">Add</button>
          </form>
        </section>
      ))}
    </div>
  );
}
