"use client";

import Calendar from "@/components/Calendar";
import { api } from "@/lib/api";
import { Todo } from "@/lib/types";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function HomePage() {
  type User = { id: number; username: string };

  const [user, setUser] = useState<User | null>(null);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [month, setMonth] = useState("2026-12");
  const [error, setError] = useState("");
  const [selectDate, setSelectDate] = useState("");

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
      } catch {
        router.replace("/login");
      }
    };
    checkLogin();
  }, [router]);

  useEffect(() => {
    const loadTodos = async () => {
      // 1. 로딩 시작: isLoading true, error 비우기
      setIsLoading(true);
      setError("");
      try {
        // 2. api(`/todos?month=${month}`) 호출해서 setTodos
        setTodos(await api(`/todos?month=${month}`));
      } catch (err) {
        setError(err instanceof Error ? err.message : "알 수 없는 오류");
      } finally {
        setIsLoading(false);
      }
    };
    loadTodos();
  }, [month]);

  if (!user) return <p>불러오는 중...</p>;

  let content;
  if (isLoading) content = <p>불러오는 중...</p>;
  else if (error) content = <p>{error}</p>;
  else if (todos.length === 0) content = <p>이번 달 할 일이 없어요</p>;
  else
    content = (
      <ul>
        {todos.map((todo) => (
          <li key={todo.id}>
            {todo.date} - {todo.title}
          </li>
        ))}
      </ul>
    );

  return (
    <div>
      <header>
        <span>{user.username}</span>
        <button onClick={handleLogout}>로그아웃</button>
      </header>
      <Calendar
        month={month}
        onChangeMonth={setMonth}
        todos={todos}
        selectDate={selectDate}
        onSelectDate={setSelectDate}
      />
      <main>{content}</main>
    </div>
  );
}
