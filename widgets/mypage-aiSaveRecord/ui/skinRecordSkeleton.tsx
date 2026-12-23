"use client";

import React, { useState } from "react";
import styles from "./skinRecordskeleton.module.css";
import { Off } from "@/shared/ui/character/q";
import { Emotion } from "@/features/charactor/ui/Character";

interface ArchiveLoadingViewProps {
  /** 상단 타이틀 (기본값: "보관소") */
  title?: string;
  /** 우측 상단 연·월 텍스트 (기본값: "2026년 12월") */
  monthLabel?: string;
  /** 아바타 이미지 URL */
  avatarUrl?: string;
  /** 하단 로딩 안내 문구 */
  loadingText?: string;
  /** 스켈레톤 카드 개수 (기본값: 3) */
  skeletonCount?: number;
  /** 월 선택 버튼 클릭 핸들러 */
  onClickMonth?: () => void;
}

export default function ArchiveLoadingView({
  title = "보관소",
  monthLabel = "2026년 12월",
  avatarUrl,
  loadingText = "리포트를 불러오고 있어요…",
  skeletonCount = 3,
  onClickMonth,
}: ArchiveLoadingViewProps) {
  const [ping, setPing] = useState(1);
  const [text, setText] = useState(
    "피부 분석을 불러오지 못했어요 , 인터넷 연결을 확인하고 다시 불러와 주세요",
  );
  const [startEmotion, setStartEmotion] = useState<Emotion>("neutral");
  const [endEmotion, setEndEmotion] = useState<Emotion>("joy");
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [isDrop, setIsDrop] = useState(false);

  return (
    <section className={styles.container} aria-busy="true" aria-live="polite">
      {/* 상단 헤더 */}

      {/* 아바타 + 로딩 점 인디케이터 */}
      <div className={styles.statusRow}>
        <Off
          dropDown={isDrop}
          trigger={ping}
          startEmotion={startEmotion}
          endEmotion={endEmotion}
          emotionDelay={1850}
          cycleInterval={1550}
          duration={2600}
          direction="up"
        />

        <div className={styles.dotsPill} aria-label="불러오는 중">
          <span className={`${styles.dot} ${styles.dot1}`} />
          <span className={`${styles.dot} ${styles.dot2}`} />
          <span className={`${styles.dot} ${styles.dot3}`} />
        </div>
      </div>

      {/* 스켈레톤 카드 리스트 */}
      <div className={styles.cardList}>
        {Array.from({ length: skeletonCount }).map((_, idx) => (
          <article key={idx} className={styles.skeletonCard} aria-hidden="true">
            {/* 카드 1행: 좌측 타이틀바 / 우측 날짜바 */}
            <div className={styles.rowBetween}>
              <div className={`${styles.sk} ${styles.skTitle}`} />
              <div className={`${styles.sk} ${styles.skMeta}`} />
            </div>

            {/* 카드 2행: 서브 텍스트 라인 */}
            <div className={`${styles.sk} ${styles.skSubtitle}`} />

            {/* 카드 3행: 3개 요약 박스 */}
            <div className={styles.boxGrid}>
              <div className={`${styles.sk} ${styles.skBox}`} />
              <div className={`${styles.sk} ${styles.skBox}`} />
              <div className={`${styles.sk} ${styles.skBox}`} />
            </div>

            {/* 카드 4행: 하단 얇은 라인 / 우측 원형 아이콘 */}
            <div className={styles.rowBetweenFooter}>
              <div className={`${styles.sk} ${styles.skFooterLine}`} />
              <div className={`${styles.sk} ${styles.skCircle}`} />
            </div>
          </article>
        ))}
      </div>

      {/* 하단 로딩 안내 문구 */}
      <p className={styles.loadingText}>{loadingText}</p>
    </section>
  );
}
