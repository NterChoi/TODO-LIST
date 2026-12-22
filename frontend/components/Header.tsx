"use client";

import { api } from "@/lib/api";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

type HeaderProps = { username: string };

const NAV = [
  { href: "/", label: "내 달력" },
  { href: "/follow", label: "팔로우" },
];

export default function Header({ username }: HeaderProps) {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    await api("/auth/logout", { method: "POST" });
    router.replace("/login");
  };

  return (
    <header className="flex items-center justify-between">
      <nav className="flex gap-3">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={pathname === item.href ? "font-bold underline" : ""}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="flex items-center gap-2">
        <span className="font-semibold">{username}</span>
        <button
          className="rounded border border-gray-300 px-3 py-1 text-sm"
          onClick={handleLogout}
        >
          로그아웃
        </button>
      </div>
    </header>
  );
}
