import React, { useEffect, useMemo, useRef, useState } from "react";
import styles from "./AiAnalysisWidget.module.css";
import { getWeeklyDates } from "@/shared/lib/dateUtils";
import { useSkinWeekly } from "@/widgets/skin-graph/model/useSkinGraph";
import { useAddSkinAnalysisRecord } from "../model/useAddSkinAiAnalysis";
import { averageData } from "../model/averageData";
import { getSuggestionTag } from "@/widgets/saverecord/model/mapFieldLabel";
import { Pair } from "./type";
import {
  getLastWeekSunday,
  getTwoWeeksAgo,
} from "@/shared/lib/getLastWeekSunday";
import { useWeeklyAiAnalysis } from "../model/useWeeklyAiAnalysis";
import {
  ObservationItem,
  SavedSkinRecord,
  SuggestionItem,
} from "@/shared/type/saveRecord";
import { SkinProfile } from "@/shared/type/user";
import { useSavedSkinRecordsQuery } from "@/shared/query/useHelperQuery";
import { formatMonthDay } from "@/shared/lib/formatMonthDay";
import ReportDetail from "@/widgets/mypage-aiSaveRecord/ui/detail";
import SkinResultBottomSheet from "./SkinResultBottomSheet";
import { useUser } from "@/entities/user/api/useUserQuery";

/* ---------- 타입 / 상수 ---------- */

type WeekKey = "last" | "twoWeeks";
type WeekRange = { key: WeekKey; label: string; start: string; end: string };
type InputStats = SavedSkinRecord & { weekly?: any; pattern?: any };

interface SpacedSentence {
  text: string;
  expression?: string;
}

const getSentenceText = (val?: SpacedSentence | string) => {
  if (!val) return "";
  if (typeof val === "string") return val;
  return val.text ?? "";
};

const getSentenceExpression = (val?: SpacedSentence | string) => {
  if (!val || typeof val === "string") return "nomal";
  return val.expression ?? "nomal";
};

/* ---------- 날짜 유틸 ---------- */

const toDateStr = (v: unknown): string | undefined =>
  typeof v === "string" ? v : (v as any)?.formattedDate;

const pad = (n: number) => String(n).padStart(2, "0");

const addDays = (dateStr: string, days: number) => {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d + days);
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
};

const parseYmd = (dateStr?: string) => {
  const [y, m, d] = (dateStr ?? "").split("-").map(Number);
  return { y, m, d };
};

/* ---------- 메인 ---------- */

export const AiEvaluationCard: React.FC = () => {
  const { data: savedRecords = [] } = useSavedSkinRecordsQuery();
  const { data: profile } = useUser();
  const { mutate: saveAnalysis } = useAddSkinAnalysisRecord();

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const selectedDay = now.getDate();
  const isSunday = now.getDay() === 0;

  const weekDays = useMemo(
    () => getWeeklyDates(year, month, selectedDay),
    [year, month, selectedDay],
  );
  const weekStart = weekDays[0];
  const weekEnd = weekDays[weekDays.length - 1];

  const lastWeek: WeekRange | null = useMemo(() => {
    const start = toDateStr(
      getLastWeekSunday(weekStart.year, weekStart.month, weekStart.day),
    );
    const end = toDateStr(
      getLastWeekSunday(weekEnd.year, weekEnd.month, weekEnd.day),
    );
    return start && end ? { key: "last", label: "지난주", start, end } : null;
  }, [weekStart, weekEnd]);

  const twoWeeksAgo: WeekRange | null = useMemo(() => {
    const start = toDateStr(
      getTwoWeeksAgo(weekStart.year, weekStart.month, weekStart.day),
    );
    const end = lastWeek ? addDays(lastWeek.start, -1) : undefined;
    return start && end
      ? { key: "twoWeeks", label: "2주 전", start, end }
      : null;
  }, [weekStart, lastWeek]);

  const lw = parseYmd(lastWeek?.start);

  const { skinGraph: lastWeekGraph } = useSkinWeekly({
    year: lw.y || year,
    month: lw.m || month,
    selectedDay: lw.d || selectedDay,
    week: lastWeek?.start ?? "",
  });

  const findAnalysis = (week: WeekRange | null) =>
    week
      ? (savedRecords as SavedSkinRecord[]).find(
          (r) => r.date?.[0] === week.start && !!r.headline,
        )
      : undefined;

  const lastDone = !!findAnalysis(lastWeek);

  const [selectedWeek, setSelectedWeek] = useState<WeekKey>("last");

  if (!lastWeek || !twoWeeksAgo) return null;

  const target = selectedWeek === "last" ? lastWeek : twoWeeksAgo;
  const targetGraph = lastWeekGraph;

  return (
    <section className={styles.card} aria-live="polite">
      <div className={styles.hd}>
        <h2 className={styles.title}>
          <span className={styles.spark} aria-hidden="true">
            ✦
          </span>
          AI 평가
        </h2>
      </div>

      <WeekTabs
        weeks={[lastWeek, twoWeeksAgo]}
        selected={selectedWeek}
        onSelect={setSelectedWeek}
      />

      <EvaluationBody
        key={target.start}
        week={target}
        skinGraph={targetGraph}
        savedRecords={savedRecords}
        savedAnalysis={findAnalysis(target)}
        canEvaluate={target.key === "last"}
        saveAnalysis={saveAnalysis}
        profile={profile}
      />
    </section>
  );
};

/* ---------- 선택 주 본문 (포커스 상태 통합 관리) ---------- */

interface BodyProps {
  week: WeekRange;
  skinGraph: any;
  savedRecords: any;
  savedAnalysis?: SavedSkinRecord;
  canEvaluate: boolean;
  saveAnalysis: any;
  profile: any;
}

const EvaluationBody = ({
  week,
  skinGraph,
  savedRecords,
  savedAnalysis,
  canEvaluate,
  saveAnalysis,
  profile,
}: BodyProps) => {
  const { isAnalyzing, hasError, analysisResult, handleWeeklyAiAnalysis } =
    useWeeklyAiAnalysis({
      profile,
      skinGraph,
      savedRecords,
      dateRange: [week.start, week.end],
      averageData,
      saveAnalysis,
    });

  const result = (savedAnalysis ?? analysisResult) as InputStats | undefined;

  const observations = result?.observations ?? [];
  const suggestions = result?.suggestions ?? [];

  // ReportDetail에 전달할 SavedSkinRecord 형태로 정규화
  const normalizedReport: SavedSkinRecord | null = useMemo(() => {
    if (!result) return null;

    return {
      ...result,
      headline:
        getSentenceText(result.headline) ||
        "주간 피부 분석 결과가 준비되었어요",
      summary: getSentenceText(result.summary),
      emotion: (result.emotion ??
        getSentenceExpression(result.headline) ??
        "neutral") as SavedSkinRecord["emotion"],
      observations: observations.map((o) => ({
        ...o,
        text: getSentenceText(o.text),
      })),
      suggestions: suggestions.map((s) => ({
        ...s,
        title: getSentenceText(s.title),
        reason: getSentenceText(s.reason),
      })),
    };
  }, [result, observations, suggestions]);

  // 바텀시트 peek 등장 트리거 및 ReportDetail 열림 상태
  const [sheetTrigger, setSheetTrigger] = useState(0);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isSheetDismissed, setIsSheetDismissed] = useState(false);
  const prevHasResultRef = useRef(false);

  useEffect(() => {
    const hasResult = Boolean(normalizedReport);
    if (!prevHasResultRef.current && hasResult) {
      setIsSheetDismissed(false);
      setSheetTrigger((n) => n + 1);
    }
    prevHasResultRef.current = hasResult;
  }, [normalizedReport]);

  const handleCloseReport = () => {
    setIsReportOpen(false);
    setIsSheetDismissed(true);
  };
  // 순서: [0] Summary, [1..obs.length] Observations 각 항목, [obs.length+1..끝] Suggestions 각 항목
  const totalFocusSteps = useMemo(() => {
    if (!result) return 0;
    return 1 + observations.length + suggestions.length;
  }, [result, observations.length, suggestions.length]);

  const [focusIndex, setFocusIndex] = useState<number>(0);
  const stepRefs = useRef<Array<HTMLElement | null>>([]);

  const focusStepAt = (idx: number) => {
    if (idx < 0 || idx >= totalFocusSteps) return;
    const el = stepRefs.current[idx];
    if (el) {
      el.focus({ preventScroll: true });
      el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  useEffect(() => {
    if (totalFocusSteps > 0) {
      setFocusIndex(0);
      requestAnimationFrame(() => {
        focusStepAt(0);
      });
    }
  }, [result, totalFocusSteps]);

  useEffect(() => {
    if (totalFocusSteps > 0) {
      focusStepAt(focusIndex);
    }
  }, [focusIndex, totalFocusSteps]);

  const handleNextFocus = () => {
    if (totalFocusSteps === 0) return;
    setFocusIndex((prev) => (prev + 1 < totalFocusSteps ? prev + 1 : 0));
  };

  const observationStartIdx = 1;
  const suggestionStartIdx = 1 + observations.length;

  return (
    <>
      <p className={styles.p}>
        {formatMonthDay(week?.start)} ~ {formatMonthDay(week?.end)} 기록을
        바탕으로
        <br />
        {canEvaluate
          ? "루틴, 식단, 컨디션을 살펴보고 다음에 시도해 볼 방향을 제안해 드려요."
          : "이 주의 기록과 평가를 확인할 수 있어요."}
      </p>

      {!result && canEvaluate && (
        <button
          type="button"
          className={styles.btn}
          onClick={handleWeeklyAiAnalysis}
          disabled={isAnalyzing}
        >
          {isAnalyzing ? "분석 중..." : `${week.label} AI 평가 받기`}
        </button>
      )}

      {!result && !canEvaluate && (
        <p className={styles.basis}>
          평가 기간이 지나 이 주의 평가는 받을 수 없어요. 기록은 그대로 확인할
          수 있어요.
        </p>
      )}

      {hasError && !result && (
        <div className={styles.err} role="alert">
          <b>평가를 불러오지 못했어요</b>
          <p>잠시 후 다시 시도해 주세요.</p>
          <button
            type="button"
            className={styles.btn}
            onClick={handleWeeklyAiAnalysis}
          >
            다시 시도
          </button>
        </div>
      )}

      {result && normalizedReport && (
        <>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <small>
              진행 포커스: {focusIndex + 1} / {totalFocusSteps}
            </small>
            <button
              type="button"
              className={styles.btn}
              onClick={handleNextFocus}
            >
              다음
            </button>
          </div>

          <Summary
            result={result}
            isFocused={focusIndex === 0}
            stepRef={(el) => {
              stepRefs.current[0] = el;
            }}
          />

          <Comparison stats={result} />
          <Pattern stats={result} />

          <Observations
            items={observations}
            startIndex={observationStartIdx}
            focusedIndex={focusIndex}
            stepRefs={stepRefs}
          />

          <Cosmetics
            items={suggestions}
            startIndex={suggestionStartIdx}
            focusedIndex={focusIndex}
            stepRefs={stepRefs}
          />

          <p className={styles.dis}>
            AI 제안은 입력한 기록을 바탕으로 한 참고용 정보이며, 의학적 진단이
            아니에요. 피부 고민이 계속되면 전문가와 상담해 보세요.
          </p>

          {/* 하단 peek 바텀시트: 클릭 시 ReportDetail 오픈 */}
          {!isReportOpen && !isSheetDismissed && (
            <SkinResultBottomSheet
              headline={normalizedReport.headline}
              triggerKey={sheetTrigger}
              autoShowOnMount={false}
              onOpen={() => setIsReportOpen(true)}
            />
          )}

          {/* 전체 검사 결과 모달 */}
          {isReportOpen && (
            <ReportDetail
              report={normalizedReport}
              onClose={() => setIsReportOpen(false)}
            />
          )}
        </>
      )}
    </>
  );
};

/* ---------- 배너 / 탭 ---------- */

const WeekTabs = ({
  weeks,
  selected,
  onSelect,
}: {
  weeks: WeekRange[];
  selected: WeekKey;
  onSelect: (k: WeekKey) => void;
}) => (
  <div className={styles.tabs} role="tablist">
    {weeks.map((w) => (
      <button
        key={w.key}
        type="button"
        role="tab"
        aria-selected={selected === w.key}
        className={`${styles.tab} ${selected === w.key ? styles.tabOn : ""}`}
        onClick={() => onSelect(w.key)}
      >
        {w.label}
      </button>
    ))}
  </div>
);

/* ---------- 하위 섹션 ---------- */

const Summary = ({
  result,
  isFocused,
  stepRef,
}: {
  result: SavedSkinRecord;
  isFocused: boolean;
  stepRef: (el: HTMLDivElement | null) => void;
}) => {
  const headlineText = getSentenceText(result.headline);
  const summaryText = getSentenceText(result.summary);

  return (
    <div
      ref={stepRef}
      tabIndex={-1}
      className={`${styles.sum} ${isFocused ? styles.focused : ""}`}
      data-expression={getSentenceExpression(result.headline)}
      style={
        isFocused ? { outline: "2px solid #111", borderRadius: 8 } : undefined
      }
    >
      {headlineText && <b>{headlineText}</b>}
      {summaryText && <p>{summaryText}</p>}
    </div>
  );
};

const diffOf = (pair: Pair) =>
  pair ? Math.round((pair[1] - pair[0]) * 10) / 10 : null;

const Comparison = ({ stats }: { stats: InputStats }) => {
  const w = stats?.weekly;
  if (!w) return null;

  const rows = [
    {
      key: "score",
      label: "피부 점수",
      pair: w.score,
      fmt: (n: number) => `${n}점`,
      up: "올랐어요",
      down: "내렸어요",
      goodWhen: "up",
    },
    {
      key: "sleep",
      label: "수면",
      pair: w.sleep,
      fmt: (n: number) => `${n}시간`,
      up: "늘었어요",
      down: "줄었어요",
      goodWhen: "up",
    },
    {
      key: "stress",
      label: "스트레스",
      pair: w.stress,
      fmt: (n: number) => `${n} / 5`,
      up: "늘었어요",
      down: "줄었어요",
      goodWhen: "down",
    },
  ]
    .map((r) => ({ ...r, diff: diffOf(r.pair) }))
    .filter((r) => r.diff !== null && Math.abs(r.diff) >= 0.2);

  if (rows.length === 0) return null;

  return (
    <>
      <div className={styles.sec}>
        <h3>직전 주와 비교</h3>
        <small>주간 평균 · 이전 주 → 이 주</small>
      </div>
      <div className={styles.cmp}>
        {rows.map((r) => {
          const diff = r.diff as number;
          const up = diff > 0;
          const good = (r.goodWhen === "up") === up;
          return (
            <div className={styles.r} key={r.key}>
              <span className={styles.l}>{r.label}</span>
              <span className={styles.v}>
                {r.pair![0]} → <b>{r.fmt(r.pair![1])}</b>
              </span>
              <span className={`${styles.d} ${good ? styles.good : ""}`}>
                {up ? "▲" : "▼"} {Math.abs(diff)} {up ? r.up : r.down}
              </span>
            </div>
          );
        })}
      </div>
    </>
  );
};

const Pattern = ({ stats }: { stats: InputStats }) => {
  const p = stats?.pattern;
  if (!p) return null;

  const gap = Math.round((p.low.avgScore - p.high.avgScore) * 10) / 10;
  const title =
    gap >= 0
      ? `스트레스가 낮은 날, 피부 점수가 평균 ${gap}점 더 높았어요`
      : `스트레스가 높은 날, 피부 점수가 평균 ${Math.abs(gap)}점 더 높았어요`;
  const lowIsHigher = gap >= 0;

  const bars = [
    {
      label: `스트레스 ${p.low.range.replace("-", "~")} · ${p.low.days}일`,
      v: p.low.avgScore,
      hi: lowIsHigher,
    },
    {
      label: `스트레스 ${p.high.range.replace("-", "~")} · ${p.high.days}일`,
      v: p.high.avgScore,
      hi: !lowIsHigher,
    },
  ];

  return (
    <div className={styles.it} style={{ marginBottom: 18 }}>
      <span className={styles.tag}>나의 패턴 · 최근 4주</span>
      <h4>{title}</h4>
      <div className={styles.bars}>
        {bars.map((b) => (
          <div
            key={b.label}
            className={`${styles.br} ${b.hi ? styles.hi : ""}`}
          >
            <span>{b.label}</span>
            <div className={styles.tr}>
              <i style={{ width: `${Math.min(100, (b.v / 5) * 100)}%` }} />
            </div>
            <b>{b.v}점</b>
          </div>
        ))}
      </div>
      <p className={styles.basis}>
        기록 {p.totalDays}일 기준이에요. 함께 움직이는 경향일 뿐 원인이라고
        단정할 수는 없어요. 기록이 쌓일수록 더 정확해져요.
      </p>
    </div>
  );
};

const Observations = ({
  items,
  startIndex,
  focusedIndex,
  stepRefs,
}: {
  items?: ObservationItem[];
  startIndex: number;
  focusedIndex: number;
  stepRefs: React.MutableRefObject<Array<HTMLElement | null>>;
}) => {
  if (!items?.length) return null;
  return (
    <>
      <div className={styles.sec}>
        <h3>함께 살펴볼 점</h3>
      </div>
      {items.map((o, i) => {
        const stepIdx = startIndex + i;
        const isFocused = focusedIndex === stepIdx;
        return (
          <div
            ref={(el) => {
              stepRefs.current[stepIdx] = el;
            }}
            tabIndex={-1}
            className={`${styles.it} ${isFocused ? styles.focused : ""}`}
            key={i}
            style={
              isFocused
                ? { outline: "2px solid #111", borderRadius: 8 }
                : undefined
            }
          >
            <span className={styles.tag}>{o.date}</span>
            <p style={{ marginTop: 0 }}>{getSentenceText(o.text)}</p>
          </div>
        );
      })}
    </>
  );
};

const Cosmetics = ({
  items,
  startIndex,
  focusedIndex,
  stepRefs,
}: {
  items?: SuggestionItem[];
  startIndex: number;
  focusedIndex: number;
  stepRefs: React.MutableRefObject<Array<HTMLElement | null>>;
}) => {
  if (!items?.length) return null;
  return (
    <>
      <div className={styles.sec} style={{ marginTop: 18 }}>
        <h3>제안</h3>
        <small>루틴에 더해 볼 단계</small>
      </div>
      {items.map((c, idx) => {
        const stepIdx = startIndex + idx;
        const isFocused = focusedIndex === stepIdx;
        const ingredients = c.ingredients ?? [];
        return (
          <div
            ref={(el) => {
              stepRefs.current[stepIdx] = el;
            }}
            tabIndex={-1}
            className={`${styles.it} ${isFocused ? styles.focused : ""}`}
            key={c.id || idx}
            style={
              isFocused
                ? { outline: "2px solid #111", borderRadius: 8 }
                : undefined
            }
          >
            <span className={styles.tag}>{getSuggestionTag(c.field)}</span>
            <h4>{getSentenceText(c.title)}</h4>
            <p>{getSentenceText(c.reason)}</p>
            {ingredients.length > 0 && (
              <div className={styles.ing}>
                {ingredients.map((ing: string) => (
                  <span key={ing}>{ing}</span>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};
