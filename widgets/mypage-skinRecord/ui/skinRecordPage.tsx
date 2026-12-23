"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import styles from "./skinRecord.module.css";
import { DateState } from "@/shared/type/date";
import { useModalStack } from "@/app/provider/modal-context";
import { MODAL_KEYS } from "@/shared/lib/modalkeys";
import { SkinCalendar } from "./modal/skinCalendar";
import { useSkinMonthSizeRecords } from "../model/useMonthRecord";
import { SkinConcern } from "@/shared/type/SkinConcern";
import { SkinRecordData } from "@/entities/skin-record/model";
import { getDayOfWeekFromDateStr } from "@/shared/lib/getDayOfWeekLabel";
import { formatShortDate } from "@/shared/lib/formatShortDate";
import { EmptyMonthState } from "./emptyMonth";
import { EmptyFilterState } from "./emptyfilterRecord";
import { RecordDetailModal } from "@/widgets/skin-calendar/ui/modal/RecordDetailModal";
import { ArchiveFilterView } from "./modal/skinFilter";
import RecordListSkeleton from "./skinSkeleton";

export interface ConditionStressState {
  stressRange: [number, number] | null;
  conditions: number[];
}

interface ArchiveRecordsTabProps {
  onSelectRecord?: (record: SkinRecordData) => void;
}

const formatMetric = (val: unknown, suffix = ""): string => {
  if (val === null || val === undefined || val === "") return "—";
  const num = Number(val);
  if (Number.isNaN(num)) return "—";
  return `${val}${suffix}`;
};

const isTodayDateStr = (dateStr?: string): boolean => {
  if (!dateStr) return false;
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  return dateStr.slice(0, 10) === today;
};

/* ------------------------------------------------------------------ */
/* 컴포지션 하위 컴포넌트                                              */
/* ------------------------------------------------------------------ */

const ArchiveHeader = ({
  year,
  month,
  onOpenCalendar,
}: {
  year: number;
  month: number;
  onOpenCalendar: () => void;
}) => (
  <div className={styles.flewWrap}>
    <button type="button" className={styles.dateBtn} onClick={onOpenCalendar}>
      <span>
        {year}년 {month}월
      </span>
      <svg
        className={styles.chevron}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <polyline points="6 9 12 15 18 9" />
      </svg>
    </button>
  </div>
);

const ArchiveFilterBar = ({
  stress,
  onStressChange,
  concern,
  onConcernChange,
  hasAnyFilter,
}: {
  stress: ConditionStressState;
  onStressChange: (next: ConditionStressState) => void;
  concern: SkinConcern[];
  onConcernChange: (next: SkinConcern[]) => void;
  hasAnyFilter: boolean;
}) => (
  // <div className={styles.filterBar} role="group" aria-label="기록 필터">
  <ArchiveFilterView
    stress={stress}
    onStressChange={onStressChange}
    concern={concern}
    onConcernChange={onConcernChange}
  />
);

const ArchiveSectionMeta = ({
  year,
  month,
  count,
}: {
  year: number;
  month: number;
  count: number;
}) => (
  <div className={styles.sectionMetaRow}>
    <span className={styles.monthSectionTitle}>
      {year}년 {month}월
    </span>
    <span className={styles.recordCountText}>기록 {count}건</span>
  </div>
);

const RecordThumbnail = ({ photos }: { photos: string[] }) => {
  const hasPhoto = photos.length > 0;
  return (
    <div className={`${styles.th} ${hasPhoto ? styles.hasPhoto : styles.no}`}>
      {hasPhoto ? (
        <>
          <img
            src={photos[0]}
            alt=""
            aria-hidden="true"
            className={styles.thImg}
          />
          <span className={styles.thPhotoLabel}>사진</span>
        </>
      ) : (
        <span className={styles.thEmptyText}>기록</span>
      )}
    </div>
  );
};

const RecordMetrics = ({
  sleepHours,
  stressScore,
  condition,
}: {
  sleepHours: unknown;
  stressScore: unknown;
  condition: unknown;
}) => {
  const sleepVal = Number(sleepHours);
  const stressVal = Number(stressScore);
  const conditionVal = Number(condition);

  const isSleepLow = !Number.isNaN(sleepVal) && sleepVal < 7;
  const isStressHigh = !Number.isNaN(stressVal) && stressVal >= 4;
  const isConditionLow = !Number.isNaN(conditionVal) && conditionVal <= 2;

  return (
    <div className={styles.btnWrap}>
      <span
        className={`${styles.metricPill} ${isSleepLow ? styles.warnSleep : ""}`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
        <span>{formatMetric(sleepHours, "h")}</span>
      </span>

      <span
        className={`${styles.metricPill} ${isStressHigh ? styles.warnStress : ""}`}
      >
        <span className={styles.tildePrefix}>~</span>
        <span>{formatMetric(stressScore)}</span>
      </span>

      <span
        className={`${styles.metricPill} ${isConditionLow ? styles.warnCondition : ""}`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <circle cx="9" cy="10" r="0.6" fill="currentColor" />
          <circle cx="15" cy="10" r="0.6" fill="currentColor" />
          <path d="M8.5 15.5c1 1.2 2.2 1.8 3.5 1.8s2.5-.6 3.5-1.8" />
        </svg>
        <span>{formatMetric(condition, "점")}</span>
      </span>
    </div>
  );
};

const RecordMealSummary = ({ item }: { item: SkinRecordData }) => {
  const recordAny = item as unknown as Record<string, unknown>;
  const mealCount =
    typeof recordAny.mealCount === "number" ? recordAny.mealCount : undefined;
  const hasLateSnack = Boolean(recordAny.lateSnack);
  const breakfastDone =
    typeof recordAny.breakfast === "boolean" ? recordAny.breakfast : undefined;
  const dinnerDone =
    typeof recordAny.dinner === "boolean" ? recordAny.dinner : undefined;

  if (
    mealCount === undefined &&
    breakfastDone === undefined &&
    dinnerDone === undefined
  ) {
    return null;
  }

  return (
    <div className={styles.mealRow}>
      {mealCount !== undefined && (
        <span className={styles.mealSummary}>
          식단 <b>{mealCount}끼</b>
          {hasLateSnack ? " · 야식" : ""}
        </span>
      )}
      {breakfastDone !== undefined && (
        <span className={breakfastDone ? styles.mealDone : styles.mealMiss}>
          아침 {breakfastDone ? "✓" : "-"}
        </span>
      )}
      {dinnerDone !== undefined && (
        <span className={dinnerDone ? styles.mealDone : styles.mealMiss}>
          저녁 {dinnerDone ? "✓" : "-"}
        </span>
      )}
    </div>
  );
};

const ArchiveRecordCard = ({
  item,
  isNewlyAdded,
  staggerIndex,
  onSelect,
}: {
  item: SkinRecordData;
  isNewlyAdded: boolean;
  staggerIndex: number;
  onSelect: (item: SkinRecordData) => void;
}) => {
  const photos: string[] = Array.isArray(item.photos) ? item.photos : [];
  const isToday = isTodayDateStr(item.date);
  const notes = Array.isArray(item.note) ? item.note : [];
  const noteInfo = item.noteinfo?.trim();

  return (
    <div
      style={
        isNewlyAdded ? { animationDelay: `${staggerIndex * 45}ms` } : undefined
      }
      className={`${styles.rec} ${isNewlyAdded ? styles.recEnter : ""}`}
      role="button"
      tabIndex={0}
      onClick={() => onSelect(item)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(item);
        }
      }}
    >
      <RecordThumbnail photos={photos} />

      <div className={styles.body}>
        <div className={styles.topLine}>
          <span className={styles.shortDate}>
            {item.date && formatShortDate(item.date)}
          </span>
          <span className={styles.dateStr}>
            ({item.date && getDayOfWeekFromDateStr(item.date, "long")})
          </span>
          {isToday && <span className={styles.todayBadge}>오늘</span>}
        </div>

        <RecordMetrics
          sleepHours={item.sleepHours}
          stressScore={item.stressScore}
          condition={item.condition}
        />

        <RecordMealSummary item={item} />

        {notes.length > 0 && (
          <div className={styles.tg}>
            {notes.map((tag: string) => (
              <span key={tag} className={styles.tagPill}>
                <i className={styles.tagDot} aria-hidden="true" />
                {tag}
              </span>
            ))}
          </div>
        )}

        {noteInfo && <p className={styles.noteInfoPreview}>“{noteInfo}”</p>}
      </div>

      <svg
        className={styles.cardArrow}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <polyline points="9 18 15 12 9 6" />
      </svg>
    </div>
  );
};

const ArchiveRecordList = ({
  records,
  enterStartIndex,
  onSelect,
}: {
  records: SkinRecordData[];
  enterStartIndex: number;
  onSelect: (item: SkinRecordData) => void;
}) => (
  <div className={styles.recordList}>
    {records.map((item, index) => {
      const isNewlyAdded = index >= enterStartIndex;
      const staggerIndex = Math.min(Math.max(0, index - enterStartIndex), 6);
      const recordKey = String(
        (item as { id?: string | number }).id ?? `${item.date}-${index}`,
      );

      return (
        <ArchiveRecordCard
          key={recordKey}
          item={item}
          isNewlyAdded={isNewlyAdded}
          staggerIndex={staggerIndex}
          onSelect={onSelect}
        />
      );
    })}
  </div>
);

const ArchiveFooter = ({ month }: { month: number }) => (
  <div className={styles.moreBtn}>
    <div className={styles.endFooterText}>{month}월 기록의 끝이에요</div>
  </div>
);

/* ------------------------------------------------------------------ */
/* 조립 컨테이너                                                       */
/* ------------------------------------------------------------------ */

export const ArchiveRecordsTab: React.FC<ArchiveRecordsTabProps> = ({
  onSelectRecord,
}) => {
  const { openModal, closeModal } = useModalStack();

  const [dateState, setDateState] = useState<DateState>(() => {
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      selectedDay: now.getDate(),
    };
  });

  const [conditionStressFilter, setConditionStressFilter] =
    useState<ConditionStressState>({
      stressRange: null,
      conditions: [],
    });
  const [selectedConcerns, setSelectedConcerns] = useState<SkinConcern[]>([]);

  const { year, month } = dateState;
  const { records: sizeRecords, isLoading } = useSkinMonthSizeRecords(
    year,
    month,
  );

  const targetYearMonth = `${year}-${String(month).padStart(2, "0")}`;

  const filteredRecords = useMemo(() => {
    return (sizeRecords ?? []).filter((item: SkinRecordData) => {
      if (item.date?.slice(0, 7) !== targetYearMonth) return false;

      if (conditionStressFilter.stressRange) {
        const [minStress, maxStress] = conditionStressFilter.stressRange;
        const stress = Number(item.stressScore);
        if (Number.isNaN(stress) || stress < minStress || stress > maxStress) {
          return false;
        }
      }

      if (conditionStressFilter.conditions.length > 0) {
        const cond = Number(item.condition);
        if (!conditionStressFilter.conditions.includes(cond)) {
          return false;
        }
      }

      if (selectedConcerns.length > 0) {
        const notes: string[] = Array.isArray(item.note) ? item.note : [];
        const hasMatchedConcern = selectedConcerns.some((concern) =>
          notes.includes(concern),
        );
        if (!hasMatchedConcern) return false;
      }

      return true;
    });
  }, [sizeRecords, targetYearMonth, conditionStressFilter, selectedConcerns]);

  const [enterStartIndex, setEnterStartIndex] = useState<number>(
    filteredRecords.length,
  );
  const prevLengthRef = useRef<number>(filteredRecords.length);

  useEffect(() => {
    const prevLen = prevLengthRef.current;
    const currLen = filteredRecords.length;

    setEnterStartIndex(currLen > prevLen ? prevLen : currLen);
    prevLengthRef.current = currLen;
  }, [filteredRecords.length]);

  const handleOpenCalendar = () => {
    openModal(
      MODAL_KEYS.MYPAGE_SKIN_RECORD_CALENDAR,
      <SkinCalendar
        dateState={dateState}
        setDateState={setDateState}
        close={closeModal}
      />,
    );
  };

  const handleSelectItem = (item?: SkinRecordData | null) => {
    if (!item || !item.date) {
      console.warn("상세 모달을 열 기록 데이터가 없습니다.", item);
      return;
    }

    openModal(
      MODAL_KEYS.RECORD_DETAIL,
      <RecordDetailModal selectedDate={item.date} initialData={item} />,
    );
    onSelectRecord?.(item);
  };

  const hasAnyFilter =
    conditionStressFilter.stressRange !== null ||
    conditionStressFilter.conditions.length > 0 ||
    selectedConcerns.length > 0;

  return (
    <section className={styles.wrap} aria-label="기록 목록">
      <div className={styles.flexWrap}>
        <ArchiveFilterBar
          stress={conditionStressFilter}
          onStressChange={setConditionStressFilter}
          concern={selectedConcerns}
          onConcernChange={setSelectedConcerns}
          hasAnyFilter={hasAnyFilter}
        />
        <ArchiveHeader
          year={year}
          month={month}
          onOpenCalendar={handleOpenCalendar}
        />
      </div>
      {isLoading ? (
        <RecordListSkeleton count={4} />
      ) : (sizeRecords?.length ?? 0) === 0 ? (
        <EmptyMonthState monthLabel={month} />
      ) : filteredRecords.length === 0 ? (
        <EmptyFilterState />
      ) : (
        <>
          <ArchiveSectionMeta
            year={year}
            month={month}
            count={filteredRecords.length}
          />
          <ArchiveRecordList
            records={filteredRecords}
            enterStartIndex={enterStartIndex}
            onSelect={handleSelectItem}
          />
        </>
      )}

      <ArchiveFooter month={month} />
    </section>
  );
};
