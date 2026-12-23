"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "./skinRecord.module.css";
import { fieldLabel, getFlags } from "../model/record";
import type { SavedSkinRecord } from "@/shared/type/saveRecord";
import { EMOTIONS, type Emotion } from "@/features/charactor/ui/Character";
import { Off } from "@/shared/ui/character/q";

// ==========================================
// 1. Types
// ==========================================

export type EmotionInput = Emotion | "nomal" | (string & {});

export interface EmotionContainer {
  startEmotion?: EmotionInput;
  endEmotion?: EmotionInput;
  emotion?: EmotionInput;
}

export interface ReportFlags {
  sleepLow?: boolean;
  stressHigh?: boolean;
  conditionLow?: boolean;
}

/** SavedSkinRecord에서 실제 observation / suggestion 항목 타입을 그대로 추출 */
type ObservationEntry = NonNullable<SavedSkinRecord["observations"]>[number];
type SuggestionEntry = NonNullable<SavedSkinRecord["suggestions"]>[number];

export type ReportDetailProps = {
  report: SavedSkinRecord;
  onClose: () => void;
  dropDown?: boolean;
  onDrop?: React.Dispatch<React.SetStateAction<boolean>>;
};

export interface BubbleData {
  isHeadline: boolean;
  badge: string;
  date: string;
  text: string;
}

// ==========================================
// 2. Pure Helpers
// ==========================================

const WARN_FIELDS = new Set(["sleepHours", "stressScore"]);

const normalizeEmotion = (
  val: unknown,
  fallback: Emotion = "neutral",
): Emotion => {
  if (typeof val !== "string" || !val) return fallback;
  if (val === "nomal") return "neutral";
  return (EMOTIONS as readonly string[]).includes(val)
    ? (val as Emotion)
    : fallback;
};

const getItemEmotions = (
  ...items: unknown[]
): { start: Emotion; end: Emotion } => {
  let startRaw: unknown;
  let endRaw: unknown;

  for (const item of items) {
    if (!item || typeof item !== "object") continue;
    const target = item as EmotionContainer;
    if (startRaw === undefined) {
      startRaw = target.startEmotion ?? target.emotion;
    }
    if (endRaw === undefined) {
      endRaw = target.endEmotion ?? target.emotion;
    }
  }

  return {
    start: normalizeEmotion(startRaw, "neutral"),
    end: normalizeEmotion(endRaw, "neutral"),
  };
};

const getSentenceText = (val: unknown): string => {
  if (typeof val === "string") return val;
  if (val && typeof val === "object" && "text" in val) {
    const text = (val as { text?: unknown }).text;
    return typeof text === "string" ? text : "";
  }
  return "";
};

const hasMetricValue = (val: unknown): boolean => {
  if (val === null || val === undefined || val === "") return false;
  if (typeof val === "number") return Number.isFinite(val);
  if (typeof val === "string") return Number.isFinite(Number(val));
  return false;
};

const formatMetricValue = (val: unknown): string => {
  if (!hasMetricValue(val)) return "-";
  return String(val);
};

// ==========================================
// 3. Main Component
// ==========================================

export default function ReportDetail({
  report,
  onClose,
  onDrop,
}: ReportDetailProps) {
  useEffect(() => {
    onDrop?.(true);
    return () => {
      onDrop?.(false);
    };
  }, [onDrop]);

  const [focusIndex, setFocusIndex] = useState(0);

  const observations = useMemo(
    () => (Array.isArray(report?.observations) ? report.observations : []),
    [report?.observations],
  );
  const suggestions = useMemo(
    () => (Array.isArray(report?.suggestions) ? report.suggestions : []),
    [report?.suggestions],
  );

  const headlineText = getSentenceText(report?.headline);
  const summaryText = getSentenceText(report?.summary);

  const obsCount = observations.length;
  const sugCount = suggestions.length;
  const totalFocusSteps = Math.max(1, 1 + obsCount + sugCount);

  const isHeadlineFocused = focusIndex === 0;
  const isFirstStep = focusIndex <= 0;
  const isLastStep = focusIndex >= totalFocusSteps - 1;

  const handleNextFocus = () => {
    setFocusIndex((prev) => Math.min(prev + 1, totalFocusSteps - 1));
  };

  const handlePrevFocus = () => {
    setFocusIndex((prev) => Math.max(prev - 1, 0));
  };

  const { start: startEmotion, end: endEmotion } = useMemo(() => {
    if (focusIndex === 0) {
      return getItemEmotions(report?.headline, report?.summary, report);
    }
    if (focusIndex <= obsCount) {
      return getItemEmotions(observations[focusIndex - 1]);
    }
    return getItemEmotions(suggestions[focusIndex - 1 - obsCount]);
  }, [focusIndex, report, observations, suggestions, obsCount]);

  const currentBubbleData = useMemo<BubbleData>(() => {
    if (focusIndex === 0) {
      return {
        isHeadline: true,
        badge: "이번 주 한마디",
        date: "",
        text: headlineText || summaryText,
      };
    }

    if (focusIndex <= obsCount) {
      const obs = observations[focusIndex - 1];
      return {
        isHeadline: false,
        badge: fieldLabel(obs?.field ?? ""),
        date: obs?.date ?? "",
        text: getSentenceText(obs?.text),
      };
    }

    const sug = suggestions[focusIndex - 1 - obsCount];
    const sugField = sug?.field ?? "";
    return {
      isHeadline: false,
      badge: sug?.item || fieldLabel(sugField),
      date: fieldLabel(sugField),
      text: `${sug?.title ?? ""} ${sug?.reason ?? ""}`.trim(),
    };
  }, [
    focusIndex,
    headlineText,
    summaryText,
    obsCount,
    observations,
    suggestions,
  ]);

  const flags: ReportFlags = useMemo(
    () => (getFlags(report) as ReportFlags) ?? {},
    [report],
  );

  // SavedSkinRecord에 없는 UI용 날짜 범위는 date 튜플([start, end])에서 안전하게 구성
  const dateRange = useMemo(() => {
    if (Array.isArray(report?.date) && report.date.length === 2) {
      return `${report.date[0]} ~ ${report.date[1]}`;
    }
    return "";
  }, [report?.date]);

  const weekLabel = "1주차";

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <section
        className={styles.sheet}
        role="dialog"
        aria-modal="true"
        aria-label={headlineText || weekLabel}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.grab} aria-hidden="true" />

        <ReportSheetHeader
          weekLabel={weekLabel}
          dateRange={dateRange}
          isHeadlineFocused={isHeadlineFocused}
        />

        <div className={styles.summary}>
          <ReportBriefingBubble
            focusIndex={focusIndex}
            isHeadlineFocused={isHeadlineFocused}
            startEmotion={startEmotion}
            endEmotion={endEmotion}
            bubble={currentBubbleData}
          />

          <div className={styles.cardDivider} />

          <ReportStepNav
            focusIndex={focusIndex}
            totalSteps={totalFocusSteps}
            isFirstStep={isFirstStep}
            isLastStep={isLastStep}
            onPrev={handlePrevFocus}
            onNext={handleNextFocus}
            onSelectStep={setFocusIndex}
          />
        </div>

        <ReportMetricsGrid
          sleepHours={report?.sleepHours}
          stressScore={report?.stressScore}
          condition={report?.condition}
          flags={flags}
        />

        {obsCount > 0 && (
          <ReportObservationTimeline
            observations={observations}
            focusIndex={focusIndex}
            onSelectStep={setFocusIndex}
          />
        )}

        {sugCount > 0 && (
          <ReportSuggestionList
            suggestions={suggestions}
            obsCount={obsCount}
            focusIndex={focusIndex}
            onSelectStep={setFocusIndex}
          />
        )}

        <div className={styles.navBar}>
          <div className={styles.navButtonsWrap} />
        </div>
      </section>
    </div>
  );
}

// ==========================================
// 4. Sub Components
// ==========================================

interface ReportSheetHeaderProps {
  weekLabel: string;
  dateRange: string;
  isHeadlineFocused: boolean;
}

function ReportSheetHeader({
  weekLabel,
  dateRange,
  isHeadlineFocused,
}: ReportSheetHeaderProps) {
  return (
    <div className={styles.sheetTopBar}>
      <div className={styles.sheetTopLeft}>
        <span className={styles.weekPill}>{weekLabel}</span>
        {dateRange && <span className={styles.weekRange}>{dateRange}</span>}
      </div>
      <span className={styles.modeLabel}>
        {isHeadlineFocused ? "한마디 모드" : "하나씩 살펴보기"}
      </span>
    </div>
  );
}

interface ReportBriefingBubbleProps {
  focusIndex: number;
  isHeadlineFocused: boolean;
  startEmotion: Emotion;
  endEmotion: Emotion;
  bubble: BubbleData;
}

function ReportBriefingBubble({
  focusIndex,
  isHeadlineFocused,
  startEmotion,
  endEmotion,
  bubble,
}: ReportBriefingBubbleProps) {
  return (
    <div className={styles.brieping}>
      <div className={styles.avatarCol}>
        <Off
          size={68}
          trigger={focusIndex + 1}
          startEmotion={startEmotion}
          endEmotion={endEmotion}
          emotionDelay={1550}
          cycleInterval={1350}
          duration={2600}
          direction="up"
        />

        {isHeadlineFocused && (
          <div className={styles.avatarMiniDots} aria-hidden="true">
            <span />
            <span />
            <span className={styles.avatarMiniDotActive} />
          </div>
        )}
      </div>

      <div
        key={focusIndex}
        className={`${styles.bubbleCard} ${
          isHeadlineFocused ? styles.bubbleCardHeadline : ""
        }`}
      >
        {isHeadlineFocused ? (
          <>
            <div className={styles.bubbleHeader}>
              <span className={styles.headlinePill}>{bubble.badge}</span>
              <span className={styles.sparkleIcon} aria-hidden="true">
                ✦
              </span>
            </div>
            <h2 className={styles.headlineBubbleText}>{bubble.text}</h2>
          </>
        ) : (
          <>
            <div className={styles.bubbleMetaRow}>
              <span className={styles.topicPill}>
                <i className={styles.topicDot} aria-hidden="true" />
                {bubble.badge}
              </span>
              {bubble.date && (
                <span className={styles.bubbleDate}>{bubble.date}</span>
              )}
            </div>
            <p className={styles.bubbleBodyText}>{bubble.text}</p>
          </>
        )}
      </div>
    </div>
  );
}

interface ReportStepNavProps {
  focusIndex: number;
  totalSteps: number;
  isFirstStep: boolean;
  isLastStep: boolean;
  onPrev: () => void;
  onNext: () => void;
  onSelectStep: (idx: number) => void;
}

function ReportStepNav({
  focusIndex,
  totalSteps,
  isFirstStep,
  isLastStep,
  onPrev,
  onNext,
  onSelectStep,
}: ReportStepNavProps) {
  return (
    <div className={styles.cardFooterNav}>
      <div className={styles.navSlot}>
        {!isFirstStep && (
          <button
            type="button"
            className={styles.navCircleBtn}
            onClick={onPrev}
            aria-label="이전 항목"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <path
                d="M14.5 7.5L10 12l4.5 4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
      </div>

      <div className={styles.progressCenter}>
        <div className={styles.stepDots} aria-hidden="true">
          {Array.from({ length: totalSteps }).map((_, idx) => {
            const isActive = idx === focusIndex;
            const isPassed = idx < focusIndex;
            return (
              <span
                key={idx}
                onClick={() => onSelectStep(idx)}
                className={`${styles.stepDot} ${
                  isActive
                    ? styles.stepDotActive
                    : isPassed
                      ? styles.stepDotPassed
                      : ""
                }`}
              />
            );
          })}
        </div>
        <div className={styles.stepMetaRow}>
          <span className={styles.stepText}>
            {focusIndex + 1} / {totalSteps}
          </span>
          {isLastStep && totalSteps > 1 && (
            <span className={styles.endBadge}>마지막 항목</span>
          )}
        </div>
      </div>

      <div className={styles.navSlot}>
        <button
          type="button"
          disabled={isLastStep}
          aria-disabled={isLastStep}
          className={`${styles.navCircleBtn} ${
            isLastStep ? styles.navCircleBtnDisabled : ""
          }`}
          onClick={onNext}
          aria-label="다음 항목"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          >
            <path
              d="M9.5 7.5L14 12l-4.5 4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}

interface ReportMetricsGridProps {
  sleepHours: SavedSkinRecord["sleepHours"];
  stressScore: SavedSkinRecord["stressScore"];
  condition: SavedSkinRecord["condition"];
  flags: ReportFlags;
}

function ReportMetricsGrid({
  sleepHours,
  stressScore,
  condition,
  flags,
}: ReportMetricsGridProps) {
  const sleepDisplay = formatMetricValue(sleepHours);
  const stressDisplay = formatMetricValue(stressScore);
  const conditionDisplay = formatMetricValue(condition);

  return (
    <div className={styles.metrics}>
      <div
        className={`${styles.metric} ${flags.sleepLow ? styles.warnSleep : ""}`}
      >
        <b>
          {sleepDisplay}
          {sleepDisplay !== "-" && <small>h</small>}
        </b>
        <span>평균 수면</span>
      </div>

      <div
        className={`${styles.metric} ${
          flags.stressHigh ? styles.warnStress : ""
        }`}
      >
        <b>{stressDisplay}</b>
        <span>평균 스트레스</span>
      </div>

      <div
        className={`${styles.metric} ${
          flags.conditionLow ? styles.warnCondition : ""
        }`}
      >
        <b>
          {conditionDisplay}
          {conditionDisplay !== "-" && <small>점</small>}
        </b>
        <span>피부 컨디션</span>
      </div>
    </div>
  );
}

interface ReportObservationTimelineProps {
  observations: ObservationEntry[];
  focusIndex: number;
  onSelectStep: (idx: number) => void;
}

function ReportObservationTimeline({
  observations,
  focusIndex,
  onSelectStep,
}: ReportObservationTimelineProps) {
  return (
    <div className={styles.block}>
      <h3 className={styles.h3}>이번 주 흐름</h3>
      <ol className={styles.timeline}>
        {observations.map((o, i) => {
          const stepIdx = 1 + i;
          const isFocused = focusIndex === stepIdx;
          const obsField = o.field ?? "";

          return (
            <li
              key={`${o.date ?? "obs"}-${i}`}
              onClick={() => onSelectStep(stepIdx)}
              className={`${styles.tItem} ${styles.focusBox} ${
                isFocused ? styles.focusedBg : ""
              }`}
            >
              <i
                className={`${styles.tDot} ${
                  WARN_FIELDS.has(obsField) ? styles.tDotWarn : ""
                }`}
                aria-hidden="true"
              />
              <div className={styles.tMeta}>
                <span className={styles.tDate}>{o.date}</span>
                <span className={styles.fieldChip}>{fieldLabel(obsField)}</span>
              </div>
              <p className={styles.tText}>{getSentenceText(o.text)}</p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

interface ReportSuggestionListProps {
  suggestions: SuggestionEntry[];
  obsCount: number;
  focusIndex: number;
  onSelectStep: (idx: number) => void;
}

function ReportSuggestionList({
  suggestions,
  obsCount,
  focusIndex,
  onSelectStep,
}: ReportSuggestionListProps) {
  return (
    <div className={styles.block}>
      <h3 className={styles.h3}>다음 주엔 이렇게 해봐요</h3>
      <ul className={styles.sugList}>
        {suggestions.map((s, i) => {
          const stepIdx = 1 + obsCount + i;
          const isFocused = focusIndex === stepIdx;
          const sugField = s.field ?? "";

          return (
            <li
              key={`${s.id ?? "sug"}-${i}`}
              onClick={() => onSelectStep(stepIdx)}
              className={`${styles.sug} ${styles.focusBox} ${
                isFocused ? styles.focusedBg : ""
              }`}
            >
              <div className={styles.sugTop}>
                <span className={styles.itemChip}>{s.item}</span>
                <span className={styles.sugField}>{fieldLabel(sugField)}</span>
              </div>
              <p className={styles.sugTitle}>{s.title}</p>
              <p className={styles.sugReason}>{s.reason}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
