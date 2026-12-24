import { Todo } from "@/lib/types";
import { useState } from "react";

type TodoListProps = {
  date: string;
  todos: Todo[]; // 선택한 날짜의 할 일만
  isLoading: boolean;
  error: string;
  onReload: () => void;
  onAdd: (title: string) => Promise<void>;
  onToggle: (todo: Todo) => Promise<void>;
  onEdit: (id: number, title: string) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
};

export default function TodoList({
  date,
  todos,
  isLoading,
  error,
  onReload,
  onAdd,
  onToggle,
  onEdit,
  onDelete,
}: TodoListProps) {
  const [title, setTitle] = useState("");
  const [formError, setFormError] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [isPending, setIsPending] = useState(false);

  const [, m, d] = date.split("-").map(Number);
  const doneCount = todos.filter((v) => v.isDone).length;

  // 추가, 체크, 수정, 삭제 공통: 실패하면 메시지 표시
  const run = async (action: () => Promise<void>) => {
    setFormError("");
    try {
      await action();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "알 수 없는 오류");
    }
  };

  const handleAdd = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (title.trim() === "") {
      setFormError("할 일을 적어 주세요");
      return;
    }

    setIsPending(true);
    await run(async () => {
      await onAdd(title.trim());
      setTitle("");
    });
    setIsPending(false);
  };

  const startEdit = (todo: Todo) => {
    setEditingId(todo.id);
    setEditTitle(todo.title);
  };

  const saveEdit = async (todo: Todo) => {
    const newTitle = editTitle.trim();
    // 비었거나 안 바뀌었으면 그냥 닫기
    if (newTitle === "" || newTitle === todo.title) {
      setEditingId(null);
      return;
    }
    await run(async () => {
      await onEdit(todo.id, newTitle);
      setEditingId(null);
    });
  };

  const handleEditKey = (
    e: React.KeyboardEvent<HTMLInputElement>,
    todo: Todo,
  ) => {
    if (e.key === "Enter") saveEdit(todo);
    if (e.key === "Escape") setEditingId(null);
  };

  // 상태 3종: 불러오는 중 / 서버 에러 / 빈 날
  let content;
  if (isLoading) content = <p className="text-gray-500">불러오는 중...</p>;
  else if (error)
    content = (
      <div className="flex items-center gap-2 text-red-500">
        <p>{error}</p>
        <button
          className="rounded border border-red-500 px-3 py-1 text-sm hover:bg-red-500/10"
          onClick={onReload}
        >
          다시 불러오기
        </button>
      </div>
    );
  else if (todos.length === 0)
    content = <p className="text-gray-500">이 날은 할 일이 없어요</p>;
  else
    content = (
      <ul className="flex flex-col gap-1">
        {todos.map((todo) => (
          <li key={todo.id} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={todo.isDone}
              onChange={() => run(() => onToggle(todo))}
            />
            {editingId === todo.id ? (
              <input
                className="flex-1 rounded border border-gray-500/40 bg-transparent px-3 py-2 outline-none focus:border-blue-500"
                value={editTitle}
                autoFocus
                onChange={(e) => setEditTitle(e.target.value)}
                onKeyDown={(e) => handleEditKey(e, todo)}
                onBlur={() => setEditingId(null)}
              />
            ) : (
              <span
                className={`flex-1 cursor-pointer ${
                  todo.isDone ? "text-gray-500 line-through" : ""
                }`}
                onDoubleClick={() => startEdit(todo)}
                title="더블클릭해서 수정"
              >
                {todo.title}
              </span>
            )}
            <button
              className="text-sm text-gray-500"
              onClick={() => startEdit(todo)}
            >
              수정
            </button>
            <button
              className="text-sm text-red-500"
              onClick={() => run(() => onDelete(todo.id))}
            >
              삭제
            </button>
          </li>
        ))}
      </ul>
    );

  return (
    <section className="rounded-xl border border-gray-500/40 p-5 shadow-sm">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-lg font-bold">
          {m}월 {d}일
        </h2>
        <span className="text-sm text-gray-500">
          할 일 {todos.length}개 · {doneCount}개 끝냄
        </span>
      </div>

      <form className="mb-2 flex gap-2" onSubmit={handleAdd}>
        <input
          className="flex-1 rounded border border-gray-500/40 bg-transparent px-3 py-2 outline-none focus:border-blue-500"
          placeholder="할 일 추가"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button
          className="rounded bg-blue-500 px-4 py-2 font-semibold text-white hover:bg-blue-600"
          disabled={isPending}
        >
          추가
        </button>
      </form>
      {formError && <p className="mb-2 text-sm text-red-500">{formError}</p>}

      {content}
    </section>
  );
}
