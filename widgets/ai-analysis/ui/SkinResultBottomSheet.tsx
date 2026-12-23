"use client";

import React, { useCallback, useEffect, useState } from "react";
import styles from "./SkinResultBottomSheet.module.css";

interface SkinResultBottomSheetProps {
  headline: string;
  hintText?: string;
  /** 값이 바뀔 때마다 바텀시트를 peek 상태로 다시 등장시킴 */
  triggerKey?: number;
  /** 첫 마운트 후 자동 등장 여부 */
  autoShowOnMount?: boolean;
  autoShowDelayMs?: number;
  /** 시트를 눌러 전체 검사 결과(ReportDetail)를 열 때 호출 */
  onOpen: () => void;
}

export const SkinResultBottomSheet: React.FC<SkinResultBottomSheetProps> = ({
  headline,
  hintText = "눌러서 검사 결과 보기 ↑",
  triggerKey = 0,
  autoShowOnMount = true,
  autoShowDelayMs = 600,
  onOpen,
}) => {
  const [visible, setVisible] = useState(false);
  const [animKey, setAnimKey] = useState(0);

  const showPeek = useCallback(() => {
    setVisible(false);
    setAnimKey((k) => k + 1);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setVisible(true);
      });
    });
  }, []);

  useEffect(() => {
    if (!autoShowOnMount) return;
    const timer = window.setTimeout(() => {
      showPeek();
    }, autoShowDelayMs);
    return () => window.clearTimeout(timer);
  }, [autoShowOnMount, autoShowDelayMs, showPeek]);

  useEffect(() => {
    if (triggerKey <= 0) return;
    showPeek();
  }, [triggerKey, showPeek]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onOpen();
    }
  };

  return (
    <section
      key={animKey}
      className={`${styles.sheet} ${visible ? styles.peek : ""}`}
      role="button"
      aria-label="검사 결과 열기"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.handle} />
      <div className={styles.head}>{headline}</div>
      <div className={styles.hint}>{hintText}</div>
    </section>
  );
};

export default SkinResultBottomSheet;
