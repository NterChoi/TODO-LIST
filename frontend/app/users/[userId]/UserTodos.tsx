"use client";

import Calendar from "@/components/Calendar";
import Header from "@/components/Header";
import { api } from "@/lib/api";
import { getToday } from "@/lib/date";
import { Todo, User } from "@/lib/types";
import { useMe } from "@/lib/useMe";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

// 팔로잉한 사람의 할 일 달력 (보기 전용)
export default function UserTodos() {
  const { userId } = useParams<{ userId: string }>();
  const [friend, setFriend] = useState<User | null>(null);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [selectDate, setSelectDate] = useState("");
  const [month, setMonth] = useState("");

  const user = useMe(() => {
    const today = getToday();
    setMonth(today.slice(0, 7));
    setSelectDate(today);
  });

  // 이름은 내 팔로잉 목록에서 찾음 (팔로우 안 한 사람이면 못 봄)
  useEffect(() => {
    const loadFriend = async () => {
      try {
        const following: User[] = await api("/users/me/following");
        setFriend(following.find((v) => v.id === Number(userId)) ?? null);
      } catch {
        setFriend(null);
      }
    };
    loadFriend();
  }, [userId]);

  useEffect(() => {
    if (!month) return;
    const loadTodos = async () => {
      setIsLoading(true);
      setError("");
      try {
        setTodos(await api(`/users/${userId}/todos?month=${month}`));
      } catch (err) {
        if (err instanceof TypeError) setError("서버에 연결할 수 없어요");
        else setError(err instanceof Error ? err.message : "알 수 없는 오류");
      } finally {
        setIsLoading(false);
      }
    };
    loadTodos();
  }, [userId, month, reloadKey]);

  const handleChangeMonth = (newMonth: string) => {
    setMonth(newMonth);
    setSelectDate(`${newMonth}-01`);
  };

  const handleToday = () => {
    const today = getToday();
    setMonth(today.slice(0, 7));
    setSelectDate(today);
  };

  if (!user || !month) return <p className="p-4">불러오는 중...</p>;

  const selectedTodos = todos.filter((v) => v.date === selectDate);
  const doneCount = selectedTodos.filter((v) => v.isDone).length;
  const [, m, d] = selectDate.split("-").map(Number);

  let content;
  if (isLoading) content = <p className="text-gray-500">불러오는 중...</p>;
  else if (error)
    content = (
      <div className="flex items-center gap-2 text-red-500">
        <p>{error}</p>
        <button
          className="rounded border border-red-500 px-3 py-1 text-sm hover:bg-red-500/10"
          onClick={() => setReloadKey((k) => k + 1)}
        >
          다시 불러오기
        </button>
      </div>
    );
  else if (selectedTodos.length === 0)
    content = <p className="text-gray-500">이 날은 할 일이 없어요</p>;
  else
    content = (
      <ul className="flex flex-col gap-1">
        {selectedTodos.map((todo) => (
          <li key={todo.id} className="flex items-center gap-2">
            <input type="checkbox" checked={todo.isDone} readOnly disabled />
            <span className={todo.isDone ? "text-gray-500 line-through" : ""}>
              {todo.title}
            </span>
          </li>
        ))}
      </ul>
    );

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4">
      <Header username={user.username} />
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold">
          {friend ? `${friend.username}의 할 일` : "할 일 보기"}
        </h1>
        <Link href="/follow" className="text-sm text-blue-500 underline">
          ← 팔로우 목록
        </Link>
      </div>

      {/* 남의 달력이라 todos만 보여 주고 추가/수정은 없음 */}
      <Calendar
        month={month}
        onChangeMonth={handleChangeMonth}
        onToday={handleToday}
        todos={error ? [] : todos}
        selectDate={selectDate}
        onSelectDate={setSelectDate}
      />

      <section className="rounded-xl border border-gray-500/40 p-5 shadow-sm">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-lg font-bold">
            {m}월 {d}일
          </h2>
          <span className="text-sm text-gray-500">
            할 일 {selectedTodos.length}개 · {doneCount}개 끝냄
          </span>
        </div>
        {content}
      </section>
    </div>
  );
}
