"use client";

import React from "react";
import styles from "./profileEditSkeleton.module.css";

interface ProfileEditSkeletonProps {
  onBack?: () => void;
  title?: string;
}

export function ProfileEditSkeleton({
  onBack,
  title = "프로필 수정",
}: ProfileEditSkeletonProps) {
  return (
    <div
      className={styles.page}
      aria-busy="true"
      aria-label="프로필 정보 불러오는 중"
    >
      <main className={styles.main}>
        {/* BasicInfo 카드 위치 */}
        <section className={styles.card}>
          <div
            className={`${styles.skeleton} ${styles.sectionTitle}`}
            style={{ width: "26%" }}
          />

          <div className={styles.avatarBlock}>
            <div className={`${styles.skeleton} ${styles.avatarCircle}`} />
            <div className={`${styles.skeleton} ${styles.providerPill}`} />
          </div>

          <div className={styles.stats}>
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className={styles.statSkeleton}>
                <div className={`${styles.skeleton} ${styles.statLabel}`} />
                <div className={`${styles.skeleton} ${styles.statValue}`} />
              </div>
            ))}
          </div>

          <div className={styles.fieldGroup}>
            <div
              className={`${styles.skeleton} ${styles.label}`}
              style={{ width: "28%" }}
            />
            <div className={`${styles.skeleton} ${styles.inputBox}`} />
            <div
              className={`${styles.skeleton} ${styles.helperText}`}
              style={{ width: "74%" }}
            />
          </div>
        </section>

        {/* AccountInfo 카드 위치 */}
        <section className={styles.card}>
          <div
            className={`${styles.skeleton} ${styles.sectionTitle}`}
            style={{ width: "26%" }}
          />

          <div className={styles.fieldGroup}>
            <div
              className={`${styles.skeleton} ${styles.label}`}
              style={{ width: "24%" }}
            />
            <div className={`${styles.skeleton} ${styles.inputBox}`} />
          </div>
        </section>
      </main>

      {/* ProfileFooter 위치 */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={`${styles.skeleton} ${styles.footerBtn}`} />
        </div>
      </footer>
    </div>
  );
}
