"use client";

import Calendar from "@/components/Calendar";
import TodoList from "@/components/TodoList";
import { api } from "@/lib/api";
import { getToday } from "@/lib/date";
import { Todo, User } from "@/lib/types";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function HomePage() {
  const [user, setUser] = useState<User | null>(null);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  // 오늘 날짜는 브라우저에서만 계산 (로그인 확인 후 채움)
  const [selectDate, setSelectDate] = useState("");
  const [month, setMonth] = useState("");
  // 값이 바뀌면 할 일을 다시 불러옴 ("다시 불러오기" 버튼용)
  const [reloadKey, setReloadKey] = useState(0);

  const router = useRouter();

  const handleLogout = async () => {
    await api("/auth/logout", { method: "POST" });
    router.replace("/login");
  };

  useEffect(() => {
    const checkLogin = async () => {
      try {
        const me = await api("/auth/me");
        setUser(me);
        // 처음엔 오늘 날짜 선택, 오늘이 있는 달 보기
        const today = getToday();
        setMonth(today.slice(0, 7));
        setSelectDate(today);
      } catch {
        router.replace("/login");
      }
    };
    checkLogin();
  }, [router]);

  useEffect(() => {
    if (!month) return; // 아직 달이 정해지기 전
    const loadTodos = async () => {
      setIsLoading(true);
      setError("");
      try {
        setTodos(await api(`/todos?month=${month}`));
      } catch (err) {
        // fetch 자체가 실패(서버 꺼짐 등)하면 TypeError: "Failed to fetch"
        if (err instanceof TypeError) setError("서버에 연결할 수 없어요");
        else setError(err instanceof Error ? err.message : "알 수 없는 오류");
      } finally {
        setIsLoading(false);
      }
    };
    loadTodos();
  }, [month, reloadKey]);

  // 달을 옮기면 그 달 1일을 선택
  const handleChangeMonth = (newMonth: string) => {
    setMonth(newMonth);
    setSelectDate(`${newMonth}-01`);
  };

  const handleToday = () => {
    const today = getToday();
    setMonth(today.slice(0, 7));
    setSelectDate(today);
  };

  const handleAdd = async (title: string) => {
    const created: Todo = await api("/todos", {
      method: "POST",
      body: JSON.stringify({ title, date: selectDate }),
    });
    setTodos((prev) => [...prev, created]);
  };

  const handleToggle = async (todo: Todo) => {
    const updated: Todo = await api(`/todos/${todo.id}`, {
      method: "PATCH",
      body: JSON.stringify({ isDone: !todo.isDone }),
    });
    setTodos((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
  };

  const handleEdit = async (id: number, title: string) => {
    const updated: Todo = await api(`/todos/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ title }),
    });
    setTodos((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
  };

  const handleDelete = async (id: number) => {
    await api(`/todos/${id}`, { method: "DELETE" });
    setTodos((prev) => prev.filter((v) => v.id !== id));
  };

  if (!user || !month) return <p className="p-4">불러오는 중...</p>;

  const selectedTodos = todos.filter((v) => v.date === selectDate);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4">
      <header className="flex items-center justify-between">
        <span className="font-semibold">{user.username}</span>
        <button
          className="rounded border border-gray-300 px-3 py-1 text-sm"
          onClick={handleLogout}
        >
          로그아웃
        </button>
      </header>
      <Calendar
        month={month}
        onChangeMonth={handleChangeMonth}
        onToday={handleToday}
        todos={todos}
        selectDate={selectDate}
        onSelectDate={setSelectDate}
      />
      <main>
        {/* key가 바뀌면 TodoList를 새로 만듦 → 날짜를 바꾸면 입력창, 에러 메시지 초기화 */}
        <TodoList
          key={selectDate}
          date={selectDate}
          todos={selectedTodos}
          isLoading={isLoading}
          error={error}
          onReload={() => setReloadKey((k) => k + 1)}
          onAdd={handleAdd}
          onToggle={handleToggle}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </main>
    </div>
  );
}
