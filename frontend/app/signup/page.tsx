"use client";

import { api } from "@/lib/api";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

export default function SignupPage() {
  const PATH = "/auth/signup";
  const HREF = "/login";
  const AUTH_PATH = "/auth/me";
  const router = useRouter();
  const [error, setError] = useState("");
  const [signupData, setSignupData] = useState({
    username: "",
    password: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement, HTMLInputElement>,
  ) => {
    setSignupData((prev: { username: string; password: string }) => {
      const { name, value } = e.target;
      return { ...prev, [name]: value };
    });
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    try {
      await api(PATH, { method: "POST", body: JSON.stringify(signupData) });
      router.push(HREF);
    } catch (err) {
      setError(err instanceof Error ? err.message : "알 수 없는 오류");
    }
  };

  useEffect(() => {
    const checkLogin = async () => {
      // try: api('/auth/me') 성공하면 router.replace('/')

      try {
        await api(AUTH_PATH);
        router.replace("/");
      } catch {}
      // catch: 비워 두기 (401 = 로그인 안 됨 = 정상)
    };
    checkLogin();
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="flex w-full max-w-sm flex-col gap-4 rounded-xl border border-gray-500/40 p-6 shadow-sm"
      >
        <div>
          <h1 className="text-2xl font-bold">회원가입</h1>
          <p className="mt-1 text-sm text-gray-500">
            아이디와 비밀번호만 있으면 시작할 수 있어요
          </p>
        </div>

        <label className="flex flex-col gap-1 text-sm">
          아이디
          <input
            className="rounded border border-gray-500/40 bg-transparent px-3 py-2 text-base outline-none focus:border-blue-500"
            type="text"
            name="username"
            placeholder="아이디"
            autoComplete="username"
            value={signupData.username}
            required
            onChange={handleChange}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          비밀번호
          <input
            className="rounded border border-gray-500/40 bg-transparent px-3 py-2 text-base outline-none focus:border-blue-500"
            type="password"
            name="password"
            placeholder="비밀번호"
            autoComplete="new-password"
            value={signupData.password}
            required
            onChange={handleChange}
          />
        </label>

        {error && <p className="text-sm text-red-500">{error}</p>}
        <button
          type="submit"
          className="rounded bg-blue-500 py-2 font-semibold text-white hover:bg-blue-600"
        >
          회원가입
        </button>

        <p className="text-center text-sm text-gray-500">
          이미 계정이 있나요?{" "}
          <Link href="/login" className="text-blue-500 underline">
            로그인
          </Link>
        </p>
      </form>
    </main>
  );
}
