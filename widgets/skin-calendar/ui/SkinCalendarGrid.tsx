import React, { useEffect, useRef, useState } from "react";
import styles from "./SkinCalendarWidet.module.css";

interface SkinCalendarGridProps {
  weeks: (number | null)[][];
  selectedDay: number;
  today: number;
  isCurrentMonthYear: boolean;
  isFutureMonth: boolean;
  monthLoading: boolean;
  recordMap: Map<number, number>;
  onDayClick: (day: number) => void;
}

type GridAnimMode = "pending" | "loading" | "wave" | "quick" | "idle";

export const SkinCalendarGrid: React.FC<SkinCalendarGridProps> = ({
  weeks,
  selectedDay,
  today,
  isCurrentMonthYear,
  isFutureMonth,
  monthLoading,
  recordMap,
  onDayClick,
}) => {
  const [animMode, setAnimMode] = useState<GridAnimMode>("idle");
  const loadingShownRef = useRef(false);

  // 200ms 이상 로딩이 지속될 때만 로딩 애니메이션 활성화
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    if (monthLoading) {
      loadingShownRef.current = false;

      timer = setTimeout(() => {
        loadingShownRef.current = true;
        setAnimMode("loading");
      }, 200);
    } else {
      // 로딩이 보였었다면 wave 효과, 너무 빨랐다면 quick 효과 적용[cite: 1]
      if (loadingShownRef.current) {
        setAnimMode("wave");
      } else {
        setAnimMode("quick");
      }
      loadingShownRef.current = false;
    }

    return () => clearTimeout(timer);
  }, [monthLoading]);

  const getConditionTag = (condition: number) => {
    if (condition >= 4) return "good";
    if (condition === 3) return "ok2";
    return "bad";
  };

  // 컨테이너 애니메이션 모드 클래스 매핑
  const containerModeClass =
    animMode === "loading"
      ? styles.mLoading
      : animMode === "wave"
        ? styles.mWave
        : animMode === "quick"
          ? styles.mQuick
          : "";

  return (
    <div className={styles.container}>
      {/* 요일 헤더 */}
      <div className={styles.dowHeader}>
        {"일월화수목금토".split("").map((dow) => (
          <div key={dow} className={styles.dow}>
            {dow}
          </div>
        ))}
      </div>

      {/* 주 단위 그리드 */}
      <div
        className={`${styles.calContainer} ${containerModeClass}`}
        aria-busy={animMode === "loading" || animMode === "pending"}
      >
        {weeks.map((week, weekIndex) => (
          <div key={`week-${weekIndex}`} className={styles.weekRow}>
            {week.map((d, dayIndex) => {
              if (d === null) {
                return (
                  <div
                    key={`empty-${weekIndex}-${dayIndex}`}
                    className={styles.emptyCell}
                  />
                );
              }

              const isFuture =
                isFutureMonth || (isCurrentMonthYear && d > today);
              const condition = recordMap.get(d);
              const tag =
                condition !== undefined ? getConditionTag(condition) : null;

              const diagonalIndex = weekIndex + dayIndex;

              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => !isFuture && onDayClick(d)}
                  disabled={isFuture}
                  aria-pressed={!isFuture && d === selectedDay}
                  style={{ "--d": diagonalIndex } as React.CSSProperties}
                  className={`
      ${styles.calBtn}
      ${d === today && isCurrentMonthYear ? styles.today : ""}
      ${isFuture ? styles.fut : ""}
      ${!isFuture && d === selectedDay ? styles.sel : ""}
      ${!isFuture && tag ? styles[tag] : ""} 
    `}
                >
                  {d}

                  {/* 하단 상태 도트 렌더링[cite: 1] */}
                  {!isFuture && animMode === "loading" && (
                    <span className={`${styles.dot} ${styles.ld}`} />
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};
