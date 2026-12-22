"use client";

import Header from "@/components/Header";
import { api } from "@/lib/api";
import { User } from "@/lib/types";
import { useMe } from "@/lib/useMe";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function FollowPage() {
  const user = useMe();
  const [following, setFollowing] = useState<User[]>([]);
  const [followers, setFollowers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // 사용자 찾기
  const [keyword, setKeyword] = useState("");
  const [found, setFound] = useState<User | null>(null);
  const [searchError, setSearchError] = useState("");
  // 팔로우/언팔로우 실패 메시지
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    const loadFollows = async () => {
      setIsLoading(true);
      setError("");
      try {
        // 두 요청을 동시에 보내고 둘 다 끝날 때까지 기다림
        const [followingList, followerList] = await Promise.all([
          api("/users/me/following"),
          api("/users/me/followers"),
        ]);
        setFollowing(followingList);
        setFollowers(followerList);
      } catch (err) {
        if (err instanceof TypeError) setError("서버에 연결할 수 없어요");
        else setError(err instanceof Error ? err.message : "알 수 없는 오류");
      } finally {
        setIsLoading(false);
      }
    };
    loadFollows();
  }, [reloadKey]);

  const isFollowing = (id: number) => following.some((v) => v.id === id);

  const handleSearch = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFound(null);
    setSearchError("");
    if (keyword.trim() === "") {
      setSearchError("아이디를 적어 주세요");
      return;
    }
    try {
      const result: User = await api(
        `/users?username=${encodeURIComponent(keyword.trim())}`,
      );
      setFound(result);
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : "알 수 없는 오류");
    }
  };

  const handleFollow = async (target: User) => {
    setActionError("");
    try {
      await api(`/follows/${target.id}`, { method: "POST" });
      setFollowing((prev) => [target, ...prev]);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "알 수 없는 오류");
    }
  };

  const handleUnfollow = async (target: User) => {
    setActionError("");
    try {
      await api(`/follows/${target.id}`, { method: "DELETE" });
      setFollowing((prev) => prev.filter((v) => v.id !== target.id));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "알 수 없는 오류");
    }
  };

  if (!user) return <p className="p-4">불러오는 중...</p>;

  // 팔로우 / 언팔로우 버튼 (나 자신이면 버튼 없음)
  const followButton = (target: User) => {
    if (target.id === user.id) {
      return <span className="text-sm text-gray-500">나</span>;
    }
    if (isFollowing(target.id)) {
      return (
        <button
          className="rounded border border-gray-500/40 px-3 py-1 text-sm hover:bg-gray-500/20"
          onClick={() => handleUnfollow(target)}
        >
          언팔로우
        </button>
      );
    }
    return (
      <button
        className="rounded bg-blue-500 px-3 py-1 text-sm font-semibold text-white hover:bg-blue-600"
        onClick={() => handleFollow(target)}
      >
        팔로우
      </button>
    );
  };

  let lists;
  if (isLoading) lists = <p className="text-gray-500">불러오는 중...</p>;
  else if (error)
    lists = (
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
  else
    lists = (
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <h2 className="mb-2 font-bold">팔로잉 {following.length}</h2>
          {following.length === 0 ? (
            <p className="text-sm text-gray-500">아직 팔로우한 사람이 없어요</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {following.map((v) => (
                <li key={v.id} className="flex items-center gap-2">
                  <span className="flex-1">{v.username}</span>
                  <Link
                    href={`/users/${v.id}`}
                    className="text-sm text-blue-500 underline"
                  >
                    할 일 보기
                  </Link>
                  {followButton(v)}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h2 className="mb-2 font-bold">팔로워 {followers.length}</h2>
          {followers.length === 0 ? (
            <p className="text-sm text-gray-500">아직 팔로워가 없어요</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {followers.map((v) => (
                <li key={v.id} className="flex items-center gap-2">
                  <span className="flex-1">{v.username}</span>
                  {followButton(v)}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4">
      <Header username={user.username} />

      <section className="rounded-xl border border-gray-500/40 p-5 shadow-sm">
        <h1 className="mb-3 text-lg font-bold">사용자 찾기</h1>
        <form className="flex gap-2" onSubmit={handleSearch}>
          <input
            className="flex-1 rounded border border-gray-500/40 bg-transparent px-3 py-2 outline-none focus:border-blue-500"
            placeholder="아이디로 찾기"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <button className="rounded bg-blue-500 px-4 py-2 font-semibold text-white hover:bg-blue-600">
            찾기
          </button>
        </form>
        {searchError && (
          <p className="mt-2 text-sm text-red-500">{searchError}</p>
        )}
        {found && (
          <div className="mt-3 flex items-center gap-2">
            <span className="flex-1 font-semibold">{found.username}</span>
            {followButton(found)}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-gray-500/40 p-5 shadow-sm">
        {actionError && (
          <p className="mb-2 text-sm text-red-500">{actionError}</p>
        )}
        {lists}
      </section>
    </div>
  );
}
