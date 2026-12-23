import { Fragment, useId, useMemo, useState } from "react";
import type { KeyboardEvent } from "react";
import { Card } from "@/shared/ui/Card";
import styles from "./SkinGraphWidget.module.css";
import { getWeeklyDates } from "@/shared/lib/dateUtils";
import { useSkinWeekly } from "../model/useSkinGraph";
import { getTone } from "@/widgets/skin-calendar/model/getTone";
import { createSkinRecordMap } from "../model/createRecordMap";
import { MetricType } from "@/shared/type/skinOptions";

type WeekDay = ReturnType<typeof getWeeklyDates>[number];
type SkinRecordMap = ReturnType<typeof createSkinRecordMap>;
type SkinRecord = SkinRecordMap extends Map<string, infer T> ? T : never;

interface SelectedDate {
  year: number;
  month: number;
  day: number;
}

interface SkinGraphWidgetProps {
  year: number;
  month: number;
  selectedDay: number;
  onDateChange: (date: SelectedDate) => void;
}

const METRIC_OPTIONS: { value: MetricType; label: string }[] = [
  { value: "score", label: "피부 점수" },
  { value: "sleep", label: "수면" },
  { value: "stress", label: "스트레스" },
];

const UNIT_MAP: Record<MetricType, string> = {
  score: "점",
  sleep: "시간",
  stress: " / 5",
};

export const SkinGraphWidget = ({
  year,
  month,
  selectedDay,
  onDateChange,
}: SkinGraphWidgetProps) => {
  // 1. 로컬 상태
  const [metric, setMetric] = useState<MetricType>("score");

  // 2. 순수 계산
  const weekDays = useMemo(
    () => getWeeklyDates(year, month, selectedDay),
    [year, month, selectedDay],
  );
  const weekStartDate = weekDays[0]?.formattedDate ?? "";

  // 3. 서버 데이터
  const { skinGraph } = useSkinWeekly({
    year,
    month,
    selectedDay,
    week: weekStartDate,
  });

  const recordMap = useMemo(() => createSkinRecordMap(skinGraph), [skinGraph]);

  // 4. 화면용 파생값
  const values = useMemo(
    () =>
      weekDays.map((weekDay) =>
        getMetricValue(recordMap.get(weekDay.formattedDate), metric),
      ),
    [weekDays, recordMap, metric],
  );

  const recordedValues = values.filter(
    (value): value is number => value !== null,
  );
  const average = recordedValues.length
    ? recordedValues.reduce((sum, value) => sum + value, 0) /
      recordedValues.length
    : null;

  const summaryText =
    average === null
      ? "이 주에는 기록이 없어요"
      : `평균 ${formatMetricValue(average, metric)} · ${recordedValues.length}일 기록 기준`;

  const selectedFormattedDate = formatDateParts(year, month, selectedDay);
  const selectedRecord = recordMap.get(selectedFormattedDate);
  const activeDayIndex = weekDays.findIndex(
    (weekDay) => weekDay.formattedDate === selectedFormattedDate,
  );
  const selectedDate = new Date(year, month - 1, selectedDay);
  const today = new Date();
  const todayFormattedDate = formatDateParts(
    today.getFullYear(),
    today.getMonth() + 1,
    today.getDate(),
  );

  // 5. 사용자 행동
  const moveWeek = (offsetDays: number) => {
    const nextDate = new Date(year, month - 1, selectedDay + offsetDays);
    onDateChange({
      year: nextDate.getFullYear(),
      month: nextDate.getMonth() + 1,
      day: nextDate.getDate(),
    });
  };

  const handleSelectDay = (weekDay: WeekDay) => {
    onDateChange({
      year: weekDay.year,
      month: weekDay.month,
      day: weekDay.day,
    });
  };

  // 6. 화면 조립
  return (
    <Card>
      <SkinGraphHeader
        summaryText={summaryText}
        onPrevWeek={() => moveWeek(-7)}
        onNextWeek={() => moveWeek(7)}
      />

      <MetricTabs metric={metric} onMetricChange={setMetric} />

      <SkinGraphChart
        weekDays={weekDays}
        values={values}
        metric={metric}
        activeDayIndex={activeDayIndex}
        todayFormattedDate={todayFormattedDate}
        onSelectDay={handleSelectDay}
      />

      <SkinGraphDetail
        dateLabel={`${month}월 ${selectedDay}일 ${"일월화수목금토"[selectedDate.getDay()]}요일`}
        record={selectedRecord}
      />
    </Card>
  );
};

/* ---------------- Header ---------------- */

interface SkinGraphHeaderProps {
  summaryText: string;
  onPrevWeek: () => void;
  onNextWeek: () => void;
}

function SkinGraphHeader({
  summaryText,
  onPrevWeek,
  onNextWeek,
}: SkinGraphHeaderProps) {
  return (
    <div className={styles.gh}>
      <div>
        <div className={styles.ws}>{summaryText}</div>
      </div>
      <div className={styles.wn}>
        <button
          type="button"
          className={styles.nav}
          onClick={onPrevWeek}
          aria-label="이전 주"
        >
          ‹
        </button>
        <button
          type="button"
          className={styles.nav}
          onClick={onNextWeek}
          aria-label="다음 주"
        >
          ›
        </button>
      </div>
    </div>
  );
}

/* ---------------- MetricTabs ---------------- */

interface MetricTabsProps {
  metric: MetricType;
  onMetricChange: (metric: MetricType) => void;
}

function MetricTabs({ metric, onMetricChange }: MetricTabsProps) {
  const activeIndex = METRIC_OPTIONS.findIndex(
    (option) => option.value === metric,
  );

  return (
    <div className={styles.tabs}>
      <div
        className={styles.tabIndicator}
        style={{ transform: `translateX(${activeIndex * 100}%)` }}
      />

      {METRIC_OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          className={`${styles.tab} ${
            metric === option.value ? styles.activeTab : ""
          }`}
          aria-pressed={metric === option.value}
          onClick={() => onMetricChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/* ---------------- Chart ---------------- */

const CHART_BASE_Y = 136;
const CHART_TOP_Y = 22;
const CHART_X_POSITIONS = [34, 82.67, 131.34, 180.01, 228.68, 277.35, 326];

interface SkinGraphChartProps {
  weekDays: WeekDay[];
  values: (number | null)[];
  metric: MetricType;
  activeDayIndex: number;
  todayFormattedDate: string;
  onSelectDay: (weekDay: WeekDay) => void;
}

function SkinGraphChart({
  weekDays,
  values,
  metric,
  activeDayIndex,
  todayFormattedDate,
  onSelectDay,
}: SkinGraphChartProps) {
  const gradientId = useId().replace(/:/g, "");
  const gridValues = metric === "sleep" ? [0, 5, 10] : [1, 3, 5];
  const lineSegments =
    metric === "sleep" ? [] : buildLineSegments(values, metric);
  const selectedValue = activeDayIndex > -1 ? values[activeDayIndex] : null;

  const handleKeyDown = (
    event: KeyboardEvent<SVGRectElement>,
    weekDay: WeekDay,
  ) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onSelectDay(weekDay);
  };

  return (
    <svg
      key={weekDays[0]?.formattedDate}
      className={styles.g}
      viewBox="0 0 360 176"
      role="group"
      aria-label="주간 그래프"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--accent)" stopOpacity=".28" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
      </defs>

      {gridValues.map((gridValue) => (
        <g key={gridValue}>
          <line
            className={styles.gl}
            x1="26"
            x2="344"
            y1={getChartY(gridValue, metric)}
            y2={getChartY(gridValue, metric)}
          />
          <text
            className={styles.ax}
            x="4"
            y={getChartY(gridValue, metric) + 3.5}
          >
            {gridValue}
          </text>
        </g>
      ))}

      {metric === "sleep"
        ? values.map((value, index) => {
            if (value === null) return null;
            const y = getChartY(value, metric);
            const tone = getTone("sleep", value);

            return (
              <rect
                key={weekDays[index].formattedDate}
                className={styles.bar}
                x={CHART_X_POSITIONS[index] - 12}
                y={y}
                width="24"
                height={CHART_BASE_Y - y}
                rx="7"
                style={{ fill: `var(--${tone})` }}
              />
            );
          })
        : lineSegments.map((segment, segmentIndex) => {
            const path = segment
              .map(([x, y], pointIndex) => `${pointIndex ? "L" : "M"}${x} ${y}`)
              .join("");
            const firstPoint = segment[0];
            const lastPoint = segment[segment.length - 1];

            return (
              <Fragment key={segmentIndex}>
                <path
                  className={styles.ar}
                  fill={`url(#${gradientId})`}
                  d={`${path}L${lastPoint[0]} ${CHART_BASE_Y}L${firstPoint[0]} ${CHART_BASE_Y}Z`}
                />
                <path className={styles.ln} pathLength="1" d={path} />
              </Fragment>
            );
          })}

      {metric !== "sleep" &&
        values.map((value, index) => {
          if (value === null) return null;
          const tone = getTone(metric, value);

          return (
            <circle
              key={weekDays[index].formattedDate}
              className={styles.pt}
              cx={CHART_X_POSITIONS[index]}
              cy={getChartY(value, metric)}
              r="5"
              style={{ fill: `var(--${tone})` }}
            />
          );
        })}

      {weekDays.map((weekDay, index) => {
        const isFuture = weekDay.formattedDate > todayFormattedDate;

        return (
          <g key={weekDay.formattedDate}>
            {!isFuture && values[index] === null && (
              <circle
                className={styles.miss}
                cx={CHART_X_POSITIONS[index]}
                cy={CHART_BASE_Y}
                r="3"
              />
            )}
            <text
              className={`${styles.dl} ${isFuture ? styles.dim : ""}`}
              x={CHART_X_POSITIONS[index]}
              y="152"
            >
              {"일월화수목금토"[index]}
            </text>
            <text
              className={`${styles.dn} ${isFuture ? styles.dim : ""}`}
              x={CHART_X_POSITIONS[index]}
              y="168"
            >
              {weekDay.day}
            </text>
            {!isFuture && (
              <rect
                className={styles.hit}
                x={CHART_X_POSITIONS[index] - 24}
                y="0"
                width="48"
                height="176"
                role="button"
                tabIndex={0}
                aria-label={`${weekDay.formattedDate} 선택`}
                onClick={() => onSelectDay(weekDay)}
                onKeyDown={(event) => handleKeyDown(event, weekDay)}
              />
            )}
          </g>
        );
      })}

      {activeDayIndex > -1 && (
        <g>
          <rect
            className={styles.band}
            x={CHART_X_POSITIONS[activeDayIndex] - 24}
            y="6"
            width="48"
            height="166"
            rx="14"
          />
          {selectedValue !== null && (
            <g className={styles.tip}>
              <rect
                x={Math.min(
                  300,
                  Math.max(2, CHART_X_POSITIONS[activeDayIndex] - 29),
                )}
                y={Math.max(2, getChartY(selectedValue, metric) - 38)}
                width="58"
                height="22"
                rx="8"
              />
              <text
                x={CHART_X_POSITIONS[activeDayIndex]}
                y={Math.max(2, getChartY(selectedValue, metric) - 38) + 15}
              >
                {formatMetricValue(selectedValue, metric)}
              </text>
            </g>
          )}
        </g>
      )}
    </svg>
  );
}

/* ---------------- Detail ---------------- */

interface SkinGraphDetailProps {
  dateLabel: string;
  record?: SkinRecord;
}

function SkinGraphDetail({ dateLabel, record }: SkinGraphDetailProps) {
  return (
    <div className={styles.detail}>
      <div className={styles.dt}>{dateLabel}</div>
      <div className={styles.dv}>
        {record ? (
          <>
            <div className={styles.mini}>
              <small>점수</small>
              <b>{record.condition}점</b>
            </div>
            <div className={styles.mini}>
              <small>수면</small>
              <b>{record.sleepHours}시간</b>
            </div>
            <div className={styles.mini}>
              <small>스트레스</small>
              <b>{record.stressScore} / 5</b>
            </div>
          </>
        ) : (
          <div className={styles.none}>이 날은 기록이 없어요</div>
        )}
      </div>
    </div>
  );
}

/* ---------------- 순수 함수 ---------------- */

/**
 * 연·월·일을 YYYY-MM-DD 형식의 날짜 문자열로 변환합니다.
 *
 * @param year 연도 (예: 2026)
 * @param month 월 (1 ~ 12)
 * @param day 일 (1 ~ 31)
 * @returns 두 자리로 맞춘 날짜 문자열 (예: "2026-01-05")
 */
function formatDateParts(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/**
 * 피부 기록에서 선택한 지표의 값을 꺼냅니다.
 *
 * @param record 해당 날짜의 피부 기록. 기록이 없으면 undefined
 * @param metric 꺼낼 지표 종류
 * @returns 지표 값. 기록이 없거나 유효한 숫자가 아니면 null
 */
function getMetricValue(
  record: SkinRecord | undefined,
  metric: MetricType,
): number | null {
  if (!record) return null;

  const value =
    metric === "score"
      ? record.condition
      : metric === "sleep"
        ? record.sleepHours
        : record.stressScore;

  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/**
 * 지표 값을 단위와 함께 표시용 문자열로 변환합니다.
 *
 * @param value 표시할 지표 값
 * @param metric 지표 종류
 * @returns 소수점 첫째 자리까지 반올림한 값과 단위를 합친 문자열
 */
function formatMetricValue(value: number, metric: MetricType): string {
  const rounded = Math.round(value * 10) / 10;
  return `${rounded}${UNIT_MAP[metric]}`;
}

/**
 * 지표 값을 SVG 그래프의 Y 좌표로 변환합니다.
 *
 * 수면은 0~10시간, 피부 점수와 스트레스는 0~5 척도를 기준으로 하며,
 * 범위를 벗어난 값도 그래프 영역 밖으로 나가지 않게 제한합니다.
 *
 * @param value 변환할 지표 값
 * @param metric 지표 종류
 * @returns 그래프 상단과 바닥선 사이로 제한된 Y 좌표
 */
function getChartY(value: number, metric: MetricType): number {
  const maxValue = metric === "sleep" ? 10 : 5;
  const y = CHART_BASE_Y - (value / maxValue) * (CHART_BASE_Y - CHART_TOP_Y);

  return Math.min(CHART_BASE_Y, Math.max(CHART_TOP_Y, y));
}

/**
 * 기록이 없는 날짜를 기준으로 선 그래프 구간을 나눕니다.
 *
 * @param values 요일 순서대로 정렬된 지표 값 배열. 기록이 없는 날은 null
 * @param metric 지표 종류
 * @returns 끊기지 않은 구간별 좌표 배열
 */
function buildLineSegments(
  values: (number | null)[],
  metric: MetricType,
): [number, number][][] {
  const segments: [number, number][][] = [];
  let current: [number, number][] = [];

  values.forEach((value, index) => {
    if (value === null) {
      if (current.length) segments.push(current);
      current = [];
      return;
    }

    current.push([CHART_X_POSITIONS[index], getChartY(value, metric)]);
  });

  if (current.length) segments.push(current);
  return segments;
}
