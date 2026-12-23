"use client";

import React from "react";
import styles from "./ArchiveStates.module.css";
import type { ArchiveReportPreview } from "./ArchiveMonthSwitchingView";

interface ArchiveMonthSwitchErrorViewProps {
  title?: string;
  /** 월 칩에 원래대로 되돌려 표시할 라벨 (예: "2026년 12월") */
  currentMonthLabel: string;
  /** 불러오기에 실패한 대상 월 단축명 (예: "11월") */
  failedMonthShortLabel: string;
  /** 현재 화면에 유지 중인 데이터 월 단축명 (예: "12월") */
  fallbackMonthShortLabel: string;
  items: ArchiveReportPreview[];
  isRetrying?: boolean;
  onRetry: () => void;
  onClickMonth?: () => void;
}

export default function ArchiveMonthSwitchErrorView({
  title = "보관소",
  currentMonthLabel,
  failedMonthShortLabel,
  fallbackMonthShortLabel,
  items,
  isRetrying = false,
  onRetry,
  onClickMonth,
}: ArchiveMonthSwitchErrorViewProps) {
  return (
    <section className={styles.container} aria-live="polite">
      <div className={styles.coralBanner} role="alert">
        <span className={styles.alertIcon} aria-hidden="true">
          !
        </span>
        <div className={styles.coralBannerText}>
          <strong>{failedMonthShortLabel}을 불러오지 못했어요</strong>
          <span>{fallbackMonthShortLabel} 리포트를 보여주고 있어요</span>
        </div>
        <button
          type="button"
          className={styles.coralRetryBtn}
          onClick={onRetry}
          disabled={isRetrying}
        >
          {isRetrying ? (
            <span className={styles.spinnerRingCoral} aria-hidden="true" />
          ) : (
            "다시 시도"
          )}
        </button>
      </div>

      <div className={styles.cardList}>
        {items.map((item) => (
          <article key={item.id} className={styles.reportCard}>
            <div className={styles.cardTop}>
              <span className={styles.mintBadge}>{item.badge}</span>
              <span className={styles.progressMeta}>{item.progressText}</span>
            </div>
            <h2 className={styles.cardTitle}>{item.title}</h2>
            <div className={styles.metricGrid}>
              {item.metrics.map((m) => (
                <div key={m.label} className={styles.metricBox}>
                  <span className={styles.metricLabel}>{m.label}</span>
                  <strong className={styles.metricValue}>{m.value}</strong>
                </div>
              ))}
            </div>
            <div className={styles.cardFooter}>
              <span>{item.footerText}</span>
              <span aria-hidden="true">›</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
