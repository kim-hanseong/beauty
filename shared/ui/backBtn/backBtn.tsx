"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import styles from "./backBtn.module.css";

interface BackButtonProps {
  fallbackUrl?: string;
  onClick?: () => void;
  className?: string;
  ariaLabel?: string;
}

export function BackButton({
  fallbackUrl = "/",
  onClick,
  className = styles.backBtn,
  ariaLabel = "뒤로 가기",
}: BackButtonProps) {
  const router = useRouter();

  const handleClick = useCallback(() => {
    if (onClick) {
      onClick();
      return;
    }

    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(fallbackUrl);
    }
  }, [onClick, router, fallbackUrl]);

  return (
    <button
      type="button"
      onClick={handleClick}
      className={className}
      aria-label={ariaLabel}
    >
      ‹
    </button>
  );
}
