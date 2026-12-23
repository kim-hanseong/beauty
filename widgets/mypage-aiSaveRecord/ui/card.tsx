"use client";

import styles from "./card.module.css";
import ReportDetail from "./detail";
import { MODAL_KEYS } from "@/shared/lib/modalkeys";
import { SavedSkinRecord } from "@/shared/type/saveRecord";
import { useModalStack } from "@/app/provider/modal-context";

type Props = {
  report?: SavedSkinRecord | null;
  isCurrentWeek?: boolean;
  /** 부모가 관리하는 선택 상태. 첫 클릭 = 활성, 활성 상태에서 한 번 더 클릭 = 상세 모달 */
  isActive?: boolean;
  /** 비활성 카드를 클릭했을 때 호출. 없으면 클릭 즉시 모달을 열어요 */
  onActivate?: () => void;
  onDrop?: React.Dispatch<React.SetStateAction<boolean>>;
  /** 주차 슬롯에서 내려주는 라벨(없으면 report 안에서 찾아요) */
  weekLabel?: string;
  dateRange?: string;
};

type DeltaInfo = {
  value: string;
  direction?: "up" | "down" | "flat";
};

/* ---------- 데이터 헬퍼 ---------- */
const getHeadlineText = (headline: unknown): string => {
  if (typeof headline === "string") return headline;
  if (headline && typeof headline === "object" && "text" in headline) {
    const text = (headline as { text?: unknown }).text;
    return typeof text === "string" ? text : "";
  }
  return "";
};

const getWeekLabel = (report: Record<string, unknown>): string => {
  if (typeof report.weekLabel === "string" && report.weekLabel.trim()) {
    return report.weekLabel;
  }
  const rawWeek = report.week ?? report.weekNumber ?? report.weekOfMonth;
  if (typeof rawWeek === "number") return `${rawWeek}주차`;
  if (typeof rawWeek === "string" && rawWeek.trim()) {
    return rawWeek.includes("주") ? rawWeek : `${rawWeek}주차`;
  }
  return "주간 리포트";
};

const getDateRangeLabel = (report: Record<string, unknown>): string => {
  if (typeof report.dateRange === "string") return report.dateRange;
  if (typeof report.rangeLabel === "string") return report.rangeLabel;
  if (
    typeof report.startDate === "string" &&
    typeof report.endDate === "string"
  ) {
    return `${report.startDate} ~ ${report.endDate}`;
  }
  if (typeof report.date === "string") return report.date;
  return "";
};

const getLoggedDaysCount = (report: Record<string, unknown>): number => {
  const raw =
    report.loggedDays ??
    report.recordedDays ??
    report.activeDays ??
    report.daysCount;
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return Math.max(0, Math.min(7, raw));
  }
  if (Array.isArray(report.observations)) {
    return Math.max(0, Math.min(7, report.observations.length));
  }
  return 0;
};

/** 7일 중 실제로 기록한 요일. dayFlags(boolean[7])가 있으면 그대로, 없으면 앞에서부터 채워요 */
const getDayFlags = (
  report: Record<string, unknown>,
  loggedDays: number,
): boolean[] => {
  const flags = report.dayFlags;
  if (Array.isArray(flags) && flags.length === 7) {
    return flags.map(Boolean);
  }
  return Array.from({ length: 7 }, (_, idx) => idx < loggedDays);
};

const parseDelta = (raw: unknown): DeltaInfo | null => {
  if (raw == null || raw === "") return null;
  if (typeof raw === "number") {
    if (!Number.isFinite(raw) || raw === 0) return null;
    return {
      value: Math.abs(raw).toFixed(1),
      direction: raw > 0 ? "up" : "down",
    };
  }
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    if (trimmed.includes("▲") || trimmed.startsWith("+")) {
      return { value: trimmed.replace(/^[▲+]\s*/, ""), direction: "up" };
    }
    if (trimmed.includes("▼") || trimmed.startsWith("-")) {
      return { value: trimmed.replace(/^[▼-]\s*/, ""), direction: "down" };
    }
    return { value: trimmed, direction: "flat" };
  }
  return null;
};

/** 0 이하는 '기록 없음'으로 봐요 (서버 통계도 0 이하는 제외해요) */
const hasMetric = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v) && v > 0;

/* ---------- 작은 컴포넌트 ---------- */
export function DayDots({
  flags,
  muted = false,
}: {
  flags: boolean[];
  muted?: boolean;
}) {
  const count = flags.filter(Boolean).length;
  return (
    <div
      className={`${styles.dayDotsWrap} ${muted ? styles.dayDotsMuted : ""}`}
      aria-label={`7일 중 ${count}일 기록`}
    >
      <div className={styles.dayDots} aria-hidden="true">
        {flags.map((on, idx) => (
          <span
            key={idx}
            className={`${styles.dayDot} ${on ? styles.dayDotFilled : ""}`}
          />
        ))}
      </div>
      <span className={styles.dayCount}>{count}/7일</span>
    </div>
  );
}

function Metric({
  label,
  value,
  unit,
  delta,
  lowerIsBetter = false,
}: {
  label: string;
  value: number | null | undefined;
  unit?: string;
  delta: DeltaInfo | null;
  /** 스트레스처럼 내려가는 게 좋은 지표 */
  lowerIsBetter?: boolean;
}) {
  const has = hasMetric(value);
  const moved = delta && delta.direction && delta.direction !== "flat";
  const isGood = moved ? (delta.direction === "up") !== lowerIsBetter : false;

  return (
    <div className={styles.metricBox}>
      <span className={styles.metricLabel}>{label}</span>
      <div className={styles.metricValueRow}>
        <strong
          className={`${styles.metricValue} ${has ? "" : styles.metricEmpty}`}
        >
          {has ? value : "—"}
        </strong>
        {has && unit && <span className={styles.metricUnit}>{unit}</span>}
        {has && delta && (
          <span
            className={`${styles.delta} ${
              moved ? (isGood ? styles.deltaGood : styles.deltaBad) : ""
            }`}
          >
            {delta.direction === "up" && "▲ "}
            {delta.direction === "down" && "▼ "}
            {delta.value}
          </span>
        )}
      </div>
    </div>
  );
}

/* ---------- 카드 ---------- */
export default function ReportCard({
  report,
  isCurrentWeek = false,
  isActive = false,
  onActivate,
  weekLabel: weekLabelProp,
  dateRange: dateRangeProp,
  onDrop,
}: Props) {
  const { openModal, closeModal } = useModalStack();

  if (!report) return null;

  const rec = report as unknown as Record<string, unknown>;
  const headlineText = getHeadlineText(report.headline);
  const weekLabel = weekLabelProp ?? getWeekLabel(rec);
  const dateRange = dateRangeProp ?? getDateRangeLabel(rec);
  const loggedDays = getLoggedDaysCount(rec);
  const dayFlags = getDayFlags(rec, loggedDays);
  const isThisWeek = Boolean(isCurrentWeek || rec.isCurrentWeek);

  const sleepDelta = parseDelta(rec.sleepDelta ?? rec.sleepDiff);
  const stressDelta = parseDelta(rec.stressDelta ?? rec.stressDiff);
  const conditionDelta = parseDelta(rec.conditionDelta ?? rec.conditionDiff);

  const obsCount = Array.isArray(report.observations)
    ? report.observations.length
    : 0;
  const sugCount = Array.isArray(report.suggestions)
    ? report.suggestions.length
    : 0;

  const tone = hasMetric(report.condition)
    ? report.condition >= 3
      ? "good"
      : "care"
    : "none";

  const handleCloseDetail = () => {
    onDrop?.(false);
    closeModal();
  };

  const handleDetailClick = (data: SavedSkinRecord) => {
    onDrop?.(true);
    openModal(
      MODAL_KEYS.MYPAGE_AI_SKIN_DETAIL_RECORD,
      <ReportDetail report={data} onClose={handleCloseDetail} />,
    );
  };

  // 첫 클릭: 활성화 / 활성 상태에서 한 번 더: 상세 모달
  const handleClick = () => {
    if (onActivate && !isActive) {
      onActivate();
      onDrop?.(false);
      return;
    }
    handleDetailClick(report);
  };

  const ariaLabel = `${weekLabel} ${dateRange} ${headlineText}. ${
    isActive ? "누르면 상세 리포트가 열려요" : "누르면 선택돼요"
  }`;

  return (
    <article
      className={`${styles.card} ${isActive ? styles.cardActive : ""}`}
      data-active={isActive}
      data-tone={tone}
    >
      {/* 상단: 주차 배지 + 기간 / 7일 기록 도트 */}
      <div className={styles.cardTop}>
        <div className={styles.metaLeft}>
          <span
            className={`${styles.weekTag} ${
              isActive || isThisWeek ? styles.weekTagActive : ""
            }`}
          >
            {weekLabel}
          </span>
          {dateRange && <span className={styles.range}>{dateRange}</span>}
          {isThisWeek && <span className={styles.currentBadge}>이번 주</span>}
        </div>
        <DayDots flags={dayFlags} />
      </div>

      {/* 헤드라인 */}
      <p className={styles.cardHeadline}>
        {headlineText || "기록된 주간 리포트가 있어요"}
      </p>

      {/* 3열 지표 */}
      <div className={styles.metricsGrid}>
        <Metric
          label="평균 수면"
          value={report.sleepHours}
          unit="h"
          delta={sleepDelta}
        />
        <Metric
          label="평균 스트레스"
          value={report.stressScore}
          delta={stressDelta}
          lowerIsBetter
        />
        <Metric
          label="피부 컨디션"
          value={report.condition}
          unit="점"
          delta={conditionDelta}
        />
      </div>

      {/* 하단 요약 및 액션 */}
      <div className={styles.cardFoot}>
        <div className={styles.footCounts}>
          <span>관찰 {obsCount}</span>
          <i className={styles.footDivider} aria-hidden="true">
            ·
          </i>
          <span>제안 {sugCount}</span>
        </div>

        <span className={styles.footAction} aria-hidden="true">
          {isActive && (
            <span className={styles.reportLinkLabel}>리포트 보러가기</span>
          )}
          <svg
            className={styles.chev}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m9 6 6 6-6 6" />
          </svg>
        </span>
      </div>

      {/* 카드 전체를 덮는 단일 버튼 (div 를 button 안에 넣지 않기 위한 패턴) */}
      <button
        type="button"
        className={styles.hit}
        aria-haspopup="dialog"
        aria-pressed={isActive}
        aria-label={ariaLabel}
        onClick={handleClick}
      />
    </article>
  );
}
