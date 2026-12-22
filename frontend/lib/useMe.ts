"use client";

import { api } from "@/lib/api";
import { User } from "@/lib/types";
import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useState } from "react";

// 로그인한 사용자 정보. 로그인 안 했으면 /login 으로 보냄
// onLogin: 로그인 확인이 끝난 직후 한 번 실행할 일 (선택)
export const useMe = (onLogin?: (user: User) => void) => {
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();
  // 매 렌더마다 새로 만들어지는 onLogin 때문에 effect가 다시 돌지 않도록
  const handleLogin = useEffectEvent((me: User) => onLogin?.(me));

  useEffect(() => {
    const checkLogin = async () => {
      try {
        const me: User = await api("/auth/me");
        setUser(me);
        handleLogin(me);
      } catch {
        router.replace("/login");
      }
    };
    checkLogin();
  }, [router]);

  return user;
};
