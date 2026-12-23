"use client";

import React, { useMemo, useState, useEffect } from "react";
import styles from "./skincalendar.module.css";
import { getCachedWeeks } from "@/widgets/skin-calendar/model/calendarCache";
import { useMonthRecords } from "@/widgets/skin-calendar/model/useMonthRecords";
import { getMonthFlags } from "@/widgets/skin-calendar/model/getMonthFlags";
import { DateState } from "@/shared/type/date";

export interface SkinCalendarProps {
  children?: React.ReactNode;
  dateState?: DateState;
  setDateState?: React.Dispatch<React.SetStateAction<DateState>>;
  close: () => void;
}

interface SkinCalendarHeaderProps {
  year: number;
  month: number;
  isMinMonth: boolean;
  isMaxMonth: boolean;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

interface SkinCalendarGridProps {
  year: number;
  month: number;
  weeks: (number | null)[][];
  selectedDay: number;
  today: number;
  isCurrentMonthYear: boolean;
  isFutureMonth: boolean;
  monthLoading: boolean;
  recordMap: Map<number, number>;
  onSelectDay?: (day: number) => void;
  onConfirmView: () => void;
}

type GridPhase = "loading" | "settled";

const getInitialDateState = (): DateState => {
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    selectedDay: now.getDate(),
  };
};

const getConditionTone = (condition: number) => {
  if (condition >= 4) return "good";
  if (condition === 3) return "mid";
  return "bad";
};

const SkinCalendarHeader: React.FC<SkinCalendarHeaderProps> = ({
  year,
  month,
  isMinMonth,
  isMaxMonth,
  onPrevMonth,
  onNextMonth,
}) => {
  return (
    <div className={styles.sec}>
      {!isMinMonth ? (
        <button
          type="button"
          onClick={onPrevMonth}
          className={styles.navBtn}
          aria-label="이전 달"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
      ) : (
        <div className={styles.navSpacer} />
      )}

      <h2>
        {year}년 {month}월
      </h2>

      {!isMaxMonth ? (
        <button
          type="button"
          onClick={onNextMonth}
          className={styles.navBtn}
          aria-label="다음 달"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      ) : (
        <div className={styles.navSpacer} />
      )}
    </div>
  );
};

const SkinCalendarGrid: React.FC<SkinCalendarGridProps> = ({
  year,
  month,
  weeks,
  selectedDay,
  today,
  isCurrentMonthYear,
  isFutureMonth,
  monthLoading,
  recordMap,
  onSelectDay,
  onConfirmView,
}) => {
  const phase: GridPhase = monthLoading ? "loading" : "settled";

  return (
    <>
      <div className={styles.dowHeader}>
        {"일월화수목금토".split("").map((dow) => (
          <div key={dow} className={styles.dow}>
            {dow}
          </div>
        ))}
      </div>

      <div
        key={`${year}-${month}`}
        className={`${styles.calContainer} ${
          phase === "loading" ? styles.isLoading : styles.isSettled
        }`}
        aria-busy={monthLoading}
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
              const stepIndex = weekIndex * 7 + dayIndex;

              const condition = recordMap.get(d);
              const hasRecord = condition !== undefined && condition !== null;
              const tone = hasRecord ? getConditionTone(condition) : null;
              const isUnrecorded = !isFuture && !monthLoading && !hasRecord;

              return (
                <button
                  key={`${year}-${month}-${d}`}
                  type="button"
                  disabled={isFuture}
                  aria-pressed={!isFuture && d === selectedDay}
                  style={{ "--i": stepIndex } as React.CSSProperties}
                  onClick={() => !isFuture && onSelectDay?.(d)}
                  className={[
                    styles.calBtn,
                    isUnrecorded ? styles.unrecorded : "",
                    d === today && isCurrentMonthYear ? styles.today : "",
                    isFuture ? styles.fut : "",
                    !isFuture && d === selectedDay ? styles.sel : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <span>{d}</span>

                  {!isFuture && monthLoading && (
                    <span
                      className={`${styles.dot} ${styles.dotLoading}`}
                      aria-hidden="true"
                    />
                  )}

                  {!isFuture && !monthLoading && tone && (
                    <span
                      className={`${styles.dot} ${styles.dotAppear} ${
                        tone === "good"
                          ? styles.dOk
                          : tone === "mid"
                            ? styles.dMid
                            : styles.dWarn
                      }`}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        ))}
        <span className={styles.subtitle}>
          {month}월에 기록이 {recordMap.size}일이 있어요
        </span>
        <button
          type="button"
          className={styles.saveButton}
          onClick={onConfirmView}
        >
          {year}년 {month}월 기록보기
        </button>
      </div>
    </>
  );
};

interface SkinCalendarCompound extends React.FC<SkinCalendarProps> {
  Header: typeof SkinCalendarHeader;
  Grid: typeof SkinCalendarGrid;
}

const SkinCalendarRoot: React.FC<SkinCalendarProps> = ({
  children,
  dateState,
  setDateState,
  close,
}) => {
  const [draftDateState, setDraftDateState] = useState<DateState>(
    () => dateState ?? getInitialDateState(),
  );

  // 외부 dateState가 바뀔 때(모달 오픈/초기 동기화 등) 캘린더 내부 탐색 기준도 맞춤
  useEffect(() => {
    if (!dateState) return;
    setDraftDateState((prev) =>
      prev.year === dateState.year &&
      prev.month === dateState.month &&
      prev.selectedDay === dateState.selectedDay
        ? prev
        : dateState,
    );
  }, [dateState?.year, dateState?.month, dateState?.selectedDay]);

  const { year, month, selectedDay } = draftDateState;
  const weeks = useMemo(() => getCachedWeeks(year, month), [year, month]);
  const { recordMap, isLoading, isError, refetch } = useMonthRecords(
    year,
    month,
  );
  const { today, isCurrentMonthYear, isFutureMonth, isMinMonth, isMaxMonth } =
    getMonthFlags(year, month);

  const handlePrevMonth = () => {
    setDraftDateState((prev) => {
      const nextDate = new Date(prev.year, prev.month - 2, 1);
      const nextYear = nextDate.getFullYear();
      const nextMonth = nextDate.getMonth() + 1;
      const maxDay = new Date(nextYear, nextMonth, 0).getDate();

      return {
        ...prev,
        year: nextYear,
        month: nextMonth,
        selectedDay: Math.min(prev.selectedDay, maxDay),
      };
    });
  };

  const handleNextMonth = () => {
    setDraftDateState((prev) => {
      const nextDate = new Date(prev.year, prev.month, 1);
      const nextYear = nextDate.getFullYear();
      const nextMonth = nextDate.getMonth() + 1;
      const maxDay = new Date(nextYear, nextMonth, 0).getDate();

      return {
        ...prev,
        year: nextYear,
        month: nextMonth,
        selectedDay: Math.min(prev.selectedDay, maxDay),
      };
    });
  };

  const handleDaySelect = (day: number) => {
    setDraftDateState((prev) => ({ ...prev, selectedDay: day }));
  };

  const handleConfirmView = () => {
    setDateState?.(draftDateState);
    close();
  };

  return (
    <div className={styles.container}>
      <div className={styles.grab} />
      {children ?? (
        <>
          <SkinCalendarHeader
            year={year}
            month={month}
            isMinMonth={isMinMonth}
            isMaxMonth={isMaxMonth}
            onPrevMonth={handlePrevMonth}
            onNextMonth={handleNextMonth}
          />
          <SkinCalendarGrid
            year={year}
            month={month}
            weeks={weeks}
            selectedDay={selectedDay}
            today={today}
            isCurrentMonthYear={isCurrentMonthYear}
            isFutureMonth={isFutureMonth}
            monthLoading={isLoading}
            recordMap={recordMap}
            onSelectDay={handleDaySelect}
            onConfirmView={handleConfirmView}
          />
        </>
      )}

      {isError && (
        <div className={styles.errorBar} role="alert">
          <span>월별 기록을 불러오지 못했습니다.</span>
          <button
            type="button"
            className={styles.retry}
            onClick={() => refetch()}
          >
            다시 시도
          </button>
        </div>
      )}
    </div>
  );
};

export const SkinCalendar = Object.assign(SkinCalendarRoot, {
  Header: SkinCalendarHeader,
  Grid: SkinCalendarGrid,
}) as SkinCalendarCompound;
