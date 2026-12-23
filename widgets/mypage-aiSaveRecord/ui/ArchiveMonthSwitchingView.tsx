"use client";

import React from "react";
import styles from "./ArchiveStates.module.css";

export interface ArchiveReportPreview {
  id: string;
  badge: string;
  progressText: string;
  title: string;
  metrics: { label: string; value: string }[];
  footerText: string;
}

interface ArchiveMonthSwitchingViewProps {
  title?: string;
  targetMonthLabel: string;
  items: ArchiveReportPreview[];
  avatarUrl?: string;
  onClickMonth?: () => void;
}

export default function ArchiveMonthSwitchingView({
  title = "보관소",
  targetMonthLabel,
  items,
  avatarUrl,
  onClickMonth,
}: ArchiveMonthSwitchingViewProps) {
  return (
    <section className={styles.container} aria-busy="true" aria-live="polite">
      <div className={styles.dimmedListWrap}>
        <div className={styles.cardListDimmed} aria-hidden="true">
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

        <div className={styles.centerToast} role="status">
          {avatarUrl ? (
            <img src={avatarUrl} alt="" className={styles.toastAvatar} />
          ) : null}
          <span>{targetMonthLabel} 리포트를 불러오는 중…</span>
        </div>
      </div>
    </section>
  );
}
