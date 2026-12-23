"use client";

import React from "react";
import styles from "./ArchiveStates.module.css";

interface ArchiveListErrorViewProps {
  title?: string;
  monthLabel?: string;
  avatarUrl?: string;
  bubbleText?: string;
  description?: string;
  isRetrying?: boolean;
  onRetry: () => void;
  onSupport?: () => void;
  onClickMonth?: () => void;
}

export default function ArchiveListErrorView({
  title = "보관소",
  monthLabel = "2026년 12월",
  avatarUrl,
  bubbleText = "리포트를 불러오지 못했어요",
  description = "인터넷 연결을 확인하고 다시 불러와 주세요",
  isRetrying = false,
  onRetry,
  onSupport,
  onClickMonth,
}: ArchiveListErrorViewProps) {
  return (
    <section className={styles.container} aria-live="assertive">
      <header className={styles.header}>
        <h1 className={styles.title}>{title}</h1>
        <button
          type="button"
          className={styles.monthButton}
          onClick={onClickMonth}
        >
          <span>{monthLabel}</span>
          <span className={styles.chevron} aria-hidden="true">
            ⌄
          </span>
        </button>
      </header>

      <div className={styles.errorPanel}>
        <div className={styles.speechRow}>
          <div className={styles.avatarWrap}>
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="캐릭터 아바타"
                className={styles.avatarImg}
              />
            ) : (
              <span className={styles.avatarFallback} aria-hidden="true">
                🐶
              </span>
            )}
          </div>
          <div className={styles.speechBubble}>{bubbleText}</div>
        </div>

        <p className={styles.errorDesc}>{description}</p>

        <button
          type="button"
          className={styles.primaryRetryBtn}
          onClick={onRetry}
          disabled={isRetrying}
        >
          {isRetrying ? (
            <>
              <span className={styles.spinnerRingDark} aria-hidden="true" />
              <span>다시 불러오는 중…</span>
            </>
          ) : (
            "다시 불러오기"
          )}
        </button>

        {onSupport && (
          <button
            type="button"
            className={styles.supportLink}
            onClick={onSupport}
          >
            계속 안 되면 문의하기
          </button>
        )}
      </div>
    </section>
  );
}
