"use client";

import { api } from "@/lib/api";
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
    <form onSubmit={(e) => handleSubmit(e)}>
      <input
        type="text"
        name="username"
        value={loginData.username}
        required
        onChange={handleChange}
      />
      <input
        type="password"
        name="password"
        value={loginData.password}
        required
        onChange={handleChange}
      />
      {error && <p>{error}</p>}
      <button type="submit">로그인</button>
    </form>
  );
};

export default LoginPage;
