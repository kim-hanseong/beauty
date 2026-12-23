// BottomFooter.tsx
"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./foote.module.css";

export type FooterTabKey = "home" | "calendar" | "archive" | "mypage";

export interface FooterNavItem {
  key: FooterTabKey;
  label: string;
  href: string;
  badge?: boolean;
}

const DEFAULT_ITEMS: FooterNavItem[] = [
  { key: "home", label: "홈", href: "/" },
  { key: "calendar", label: "캘린더", href: "/calendar" },
  { key: "archive", label: "보관소", href: "/archive" },
  { key: "mypage", label: "마이페이지", href: "/mypage" },
];

interface BottomFooterProps {
  items?: FooterNavItem[];
  /** 라우터 경로 자동 감지 대신 직접 탭 상태를 제어하고 싶을 때 사용 */
  activeKey?: FooterTabKey;
  onTabChange?: (key: FooterTabKey) => void;
  /** 보관소 등에 새 리뷰 알림 점 표시 */
  unreadArchiveBadge?: boolean;
}

function TabIcon({
  tabKey,
  active,
}: {
  tabKey: FooterTabKey;
  active: boolean;
}) {
  const strokeWidth = active ? 2.2 : 1.8;

  switch (tabKey) {
    case "home":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5.5 9.5V19a1.5 1.5 0 0 0 1.5 1.5h10A1.5 1.5 0 0 0 18.5 19V9.5" />
          <path d="M9.5 20.5v-6h5v6" />
        </svg>
      );
    case "calendar":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
          <path d="M8 3.2v3.6M16 3.2v3.6M3.5 9.5h17" />
          <circle cx="8.5" cy="13.5" r="1" fill="currentColor" stroke="none" />
          <circle cx="12" cy="13.5" r="1" fill="currentColor" stroke="none" />
          <circle cx="15.5" cy="13.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "archive":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3.5" y="4.5" width="17" height="4.5" rx="1.5" />
          <path d="M5 9v9.5A2 2 0 0 0 7 20.5h10a2 2 0 0 0 2-2V9" />
          <path d="M9.5 13.5h5" />
        </svg>
      );
    case "mypage":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="8.5" r="3.5" />
          <path d="M5 19.5c1.4-3.3 4-5 7-5s5.6 1.7 7 5" />
        </svg>
      );
  }
}

export const BottomFooter: React.FC<BottomFooterProps> = ({
  items = DEFAULT_ITEMS,
  activeKey,
  onTabChange,
  unreadArchiveBadge = false,
}) => {
  const pathname = usePathname();

  const isTabActive = (item: FooterNavItem) => {
    if (activeKey) return activeKey === item.key;
    if (item.href === "/") return pathname === "/";
    return pathname?.startsWith(item.href) ?? false;
  };

  return (
    <footer className={styles.footer} role="contentinfo">
      <nav className={styles.nav} aria-label="하단 주요 메뉴">
        {items.map((item) => {
          const active = isTabActive(item);
          const showBadge =
            item.badge || (item.key === "archive" && unreadArchiveBadge);

          const content = (
            <>
              <span className={styles.iconWrap}>
                <TabIcon tabKey={item.key} active={active} />
                {showBadge && <i className={styles.badge} aria-hidden="true" />}
              </span>
              <span className={styles.label}>{item.label}</span>
            </>
          );

          if (onTabChange) {
            return (
              <button
                key={item.key}
                type="button"
                className={`${styles.item} ${active ? styles.active : ""}`}
                aria-current={active ? "page" : undefined}
                onClick={() => onTabChange(item.key)}
              >
                {content}
              </button>
            );
          }

          return (
            <Link
              key={item.key}
              href={item.href}
              className={`${styles.item} ${active ? styles.active : ""}`}
              aria-current={active ? "page" : undefined}
            >
              {content}
            </Link>
          );
        })}
      </nav>
    </footer>
  );
};
