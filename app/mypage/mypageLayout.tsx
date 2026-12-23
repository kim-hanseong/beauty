"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { BackButton } from "@/shared/ui/backBtn/backBtn";
import styles from "./mypageLayout.module.css";

const ROUTE_TITLES: Record<string, string> = {
  "/mypage": "마이페이지",
  "/mypage/profileEdit": "프로필 수정",
  "/mypage/routine": "세안 루틴 편집",
  "/mypage/personalInfo": "피부 타입 · 고민",
  "/mypage/aiRecord": "피부 분석 보관소",
};

function resolveTitle(pathname: string): string {
  if (ROUTE_TITLES[pathname]) return ROUTE_TITLES[pathname];

  const matchedKey = Object.keys(ROUTE_TITLES).find((key) =>
    pathname.startsWith(`${key}/`),
  );

  return matchedKey ? ROUTE_TITLES[matchedKey] : "마이페이지";
}

export default function MyPageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const title = resolveTitle(pathname);
  const fallbackUrl = pathname === "/mypage" ? "/" : "/mypage";

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <BackButton fallbackUrl={fallbackUrl} />
        <h1 className={styles.title}>{title}</h1>
        <span className={styles.spacer} aria-hidden="true" />
      </header>

      <div className={styles.body}>{children}</div>
    </div>
  );
}
