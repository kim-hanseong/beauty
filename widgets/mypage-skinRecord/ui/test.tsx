import React, { useState, useRef, useEffect } from "react";
import styles from "./test.module.css";

type SleepBucket = "under5" | "5to7" | "7to8" | "over8";

interface InternalSleepState {
  isOpen: boolean;
  buckets: SleepBucket[];
  range: [number, number] | null; // [minHours, maxHours]
  selectionStep: "start" | "end";
}

const BUCKET_ITEMS: {
  id: SleepBucket;
  label: string;
  desc: string;
  tone: "warn" | "mid" | "ok";
}[] = [
  { id: "under5", label: "~ 5h 미만", desc: "수면 부족", tone: "warn" },
  { id: "5to7", label: "5 ~ 7h", desc: "다소 부족", tone: "mid" },
  { id: "7to8", label: "7 ~ 8h", desc: "권장 수면", tone: "ok" },
  { id: "over8", label: "8h 이상", desc: "충분한 휴식", tone: "ok" },
];

const HOUR_OPTIONS = [3, 4, 5, 6, 7, 8, 9, 10];

export const SleepFilter: React.FC = () => {
  // 확정된 필터 state (내부 관리)
  const [applied, setApplied] = useState<{
    buckets: SleepBucket[];
    range: [number, number] | null;
  }>({
    buckets: [],
    range: null,
  });

  // 팝오버 및 편집 중 임시 state (내부 관리)
  const [panel, setPanel] = useState<InternalSleepState>({
    isOpen: false,
    buckets: [],
    range: null,
    selectionStep: "start",
  });

  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setPanel((prev) => ({ ...prev, isOpen: false }));
      }
    };
    if (panel.isOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [panel.isOpen]);

  const togglePopover = () => {
    setPanel((prev) => {
      if (!prev.isOpen) {
        return {
          isOpen: true,
          buckets: [...applied.buckets],
          range: applied.range
            ? ([...applied.range] as [number, number])
            : null,
          selectionStep: "start",
        };
      }
      return { ...prev, isOpen: false };
    });
  };

  const handleToggleBucket = (bucket: SleepBucket) => {
    setPanel((prev) => {
      const exists = prev.buckets.includes(bucket);
      const nextBuckets = exists
        ? prev.buckets.filter((b) => b !== bucket)
        : [...prev.buckets, bucket];

      return {
        ...prev,
        buckets: nextBuckets,
        range: null, // 구간 선택 시 직접 범위는 초기화
        selectionStep: "start",
      };
    });
  };

  const handleSelectHour = (hour: number) => {
    setPanel((prev) => {
      if (!prev.range || prev.selectionStep === "start") {
        return {
          ...prev,
          buckets: [],
          range: [hour, hour],
          selectionStep: "end",
        };
      }
      const [start] = prev.range;
      const nextRange: [number, number] =
        hour < start ? [hour, start] : [start, hour];

      return {
        ...prev,
        buckets: [],
        range: nextRange,
        selectionStep: "start",
      };
    });
  };

  const handleApply = () => {
    setApplied({
      buckets: [...panel.buckets],
      range: panel.range ? ([...panel.range] as [number, number]) : null,
    });
    setPanel((prev) => ({ ...prev, isOpen: false }));
  };

  const handleReset = () => {
    setApplied({ buckets: [], range: null });
    setPanel((prev) => ({
      ...prev,
      buckets: [],
      range: null,
      selectionStep: "start",
    }));
  };

  const isFiltered = applied.buckets.length > 0 || applied.range !== null;

  const getButtonLabel = () => {
    if (applied.range) {
      const [min, max] = applied.range;
      return min === max ? `수면 ${min}h` : `수면 ${min}~${max}h`;
    }
    if (applied.buckets.length > 0) {
      const labels = BUCKET_ITEMS.filter((item) =>
        applied.buckets.includes(item.id),
      ).map((item) => item.label);
      return `수면 · ${labels.join(", ")}`;
    }
    return "수면 시간";
  };
  const getPanelBadgeText = () => {
    if (panel.range) {
      const [min, max] = panel.range;
      return min === max ? `${min}시간` : `${min}h ~ ${max}h`;
    }
    if (panel.buckets.length > 0) {
      return `${panel.buckets.length}개 구간`;
    }
    return "전체";
  };
  return (
    <div className={styles.wrapper} ref={wrapperRef}>
      <button
        type="button"
        className={`${styles.triggerBtn} ${isFiltered ? styles.triggerActive : ""} ${
          panel.isOpen ? styles.triggerOpen : ""
        }`}
        onClick={togglePopover}
      >
        <svg
          className={styles.triggerIcon}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
        <span>{getButtonLabel()}</span>
        {/* <svg
          className={`${styles.chevron}${panel.isOpen ? styles.chevronUp : ""}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg> */}
      </button>
      {panel.isOpen && (
        <div className={styles.popover}>
          {/* 1. 수면 구간 선택 */}
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionTitle}>수면 구간</span>
              <span className={styles.sectionBadge}>{getPanelBadgeText()}</span>
            </div>

            <div className={styles.bucketGrid}>
              {BUCKET_ITEMS.map((item) => {
                const selected = panel.buckets.includes(item.id);
                const toneClass =
                  item.tone === "warn"
                    ? styles.bucketWarn
                    : item.tone === "mid"
                      ? styles.bucketMid
                      : styles.bucketOk;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleToggleBucket(item.id)}
                    className={`${styles.bucketBtn}${selected ? toneClass : ""}`}
                  >
                    <span className={styles.bucketLabel}>{item.label}</span>
                    <span className={styles.bucketSub}>{item.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className={styles.divider} />

          {/* 2. 시간(h) 직접 범위 선택 */}
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionTitle}>
                시간 직접 지정 (3h~10h)
              </span>
              <span className={styles.sectionHint}>시작·끝 탭</span>
            </div>

            <div className={styles.hourGrid}>
              {HOUR_OPTIONS.map((hour) => {
                const inRange =
                  panel.range !== null &&
                  hour >= panel.range[0] &&
                  hour <= panel.range[1];
                const isEdge =
                  panel.range !== null &&
                  (hour === panel.range[0] || hour === panel.range[1]);
                const isLow = hour < 5;

                return (
                  <button
                    key={hour}
                    type="button"
                    onClick={() => handleSelectHour(hour)}
                    className={`${styles.hourCell}${
                      inRange ? styles.hourInRange : ""
                    } ${isEdge ? styles.hourEdge : ""} ${
                      isLow ? styles.hourLow : ""
                    }`}
                  >
                    {hour}h
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. 하단 액션 */}
          <div className={styles.footer}>
            <button
              type="button"
              className={styles.resetBtn}
              onClick={handleReset}
            >
              초기화
            </button>
            <button
              type="button"
              className={styles.applyBtn}
              onClick={handleApply}
            >
              기록 보기
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
