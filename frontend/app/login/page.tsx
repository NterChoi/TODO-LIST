"use client";

import { api } from "@/lib/api";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

const LoginPage = () => {
  const PATH = "/auth/login";
  const METHOD = "POST";
  const ROUTER_PATH = "/";
  const AUTH_PATH = "/auth/me";
  const router = useRouter();
  const [loginData, setLoginData] = useState({
    username: "",
    password: "",
  });
  const [error, setError] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement, HTMLInputElement>,
  ) => {
    const { name, value } = e.target;
    setLoginData((prev) => {
      return { ...prev, [name]: value };
    });
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    try {
      await api(PATH, { method: METHOD, body: JSON.stringify(loginData) });
      router.push(ROUTER_PATH);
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
        onSubmit={(e) => handleSubmit(e)}
        className="flex w-full max-w-sm flex-col gap-4 rounded-xl border border-gray-500/40 p-6 shadow-sm"
      >
        <div>
          <h1 className="text-2xl font-bold">로그인</h1>
          <p className="mt-1 text-sm text-gray-500">
            친구와 할 일을 공유하는 달력 TODO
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
            value={loginData.username}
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
            autoComplete="current-password"
            value={loginData.password}
            required
            onChange={handleChange}
          />
        </label>

        {error && <p className="text-sm text-red-500">{error}</p>}
        <button
          type="submit"
          className="rounded bg-blue-500 py-2 font-semibold text-white hover:bg-blue-600"
        >
          로그인
        </button>

        <p className="text-center text-sm text-gray-500">
          아직 계정이 없나요?{" "}
          <Link href="/signup" className="text-blue-500 underline">
            회원가입
          </Link>
        </p>
      </form>
    </main>
  );
};

export default LoginPage;
