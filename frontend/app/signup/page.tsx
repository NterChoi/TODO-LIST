"use client";

import { api } from "@/lib/api";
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
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        name="username"
        onChange={handleChange}
        required
        value={signupData.username}
      />
      <input
        type="password"
        name="password"
        onChange={handleChange}
        required
        value={signupData.password}
      />
      {error && <p>{error}</p>}
      <button type="submit">회원가입</button>
    </form>
  );
}
