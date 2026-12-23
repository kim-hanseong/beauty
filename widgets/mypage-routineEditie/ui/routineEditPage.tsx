"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./routineEditPage.module.css";
import WeeklyRatingCompare from "@/shared/ui/weeklyRatingCompare/weeklyRatingCompare";
import type {
  RoutineTab,
  SkinProductBase,
  skinRoutine,
} from "@/entities/skin-record/model";
import { useSkinWithProducts } from "../model/useSkinProducts";
import { mergeRoutineWithProducts } from "../model/mergeRoutineWithProducts";
import { LinkBtn } from "@/shared/ui/LinkBtn/linkBtn";
import { ProfileFetchError } from "./routineEditError";

type RoutinePeriod = RoutineTab;

interface RoutineEditPageProps {
  onAddStep?: (period: RoutineTab) => void;
}

interface SkinRecordRow {
  routineAm?: skinRoutine | skinRoutine[] | null;
  routinePm?: skinRoutine | skinRoutine[] | null;
  streakDays?: number;
  companionText?: string;
}

export interface MergedSkinRoutine
  extends
    skinRoutine,
    Pick<SkinProductBase, "image_url" | "brand" | "category"> {}

function getStepKey(item: MergedSkinRoutine, index: number): string {
  return item.id !== undefined && item.id !== null
    ? `${item.id}-${index}`
    : `step-${index}`;
}

function PeriodTabs({
  period,
  amCount,
  pmCount,
  onChange,
}: {
  period: RoutineTab;
  amCount: number;
  pmCount: number;
  onChange: (period: RoutineTab) => void;
}) {
  return (
    <div className={styles.segment} role="tablist" aria-label="루틴 시간대">
      <button
        type="button"
        role="tab"
        aria-selected={period === "am"}
        className={`${styles.segBtn} ${period === "am" ? styles.segActive : ""}`}
        onClick={() => onChange("am")}
      >
        <span>☀ 아침</span>
        <strong className={styles.segCount}>{amCount}</strong>
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={period === "pm"}
        className={`${styles.segBtn} ${period === "pm" ? styles.segActive : ""}`}
        onClick={() => onChange("pm")}
      >
        <span>☾ 저녁</span>
        <strong className={styles.segCount}>{pmCount}</strong>
      </button>
    </div>
  );
}

function SummaryCard({
  period,
  streakDays,
}: {
  period: RoutineTab;
  streakDays: number;
}) {
  return (
    <section className={styles.summaryCard}>
      <div className={styles.summaryTop}>
        <div>
          <p className={styles.summaryLabel}>
            {period === "am" ? "아침" : "저녁"} 루틴 기록
          </p>
        </div>

        <div className={styles.streakBox}>
          <p className={styles.summaryLabel}>연속 완료</p>
          <strong className={styles.streakValue}>{streakDays}일</strong>
        </div>
      </div>
    </section>
  );
}

function StepCard({
  item,
  isExpanded,
  onToggleExpand,
}: {
  item: MergedSkinRoutine;
  isExpanded: boolean;
  onToggleExpand: () => void;
}) {
  const avgScore = Number(item.average) || 0;
  const startAvgScore = Number(item.startAverage) || 0;
  const imageSrc = typeof item.image_url === "string" ? item.image_url : "";

  return (
    <article
      className={`${styles.stepCard} ${
        isExpanded ? styles.stepCardExpanded : ""
      }`}
    >
      <button
        type="button"
        className={styles.stepHeaderBtn}
        onClick={onToggleExpand}
        aria-expanded={isExpanded}
      >
        <div className={styles.productThumb}>
          {imageSrc ? (
            <Image src={imageSrc} alt={item.title} width={60} height={60} />
          ) : (
            <span aria-hidden="true">🧴</span>
          )}
        </div>

        <div className={styles.stepMeta}>
          <strong className={styles.productName}>{item.title}</strong>
          <div className={styles.ingredientList}>
            {item.ingredients.map((ing, idx) => (
              <span key={idx} className={styles.ingredientChip}>
                {ing}
              </span>
            ))}
          </div>
          <div className={styles.statGrid}>
            <div className={styles.statBox}>
              <small>누적 사용</small>
              <strong>{item.totalCount}회</strong>
            </div>

            <div className={styles.statBox}>
              <small>연속</small>
              <strong className={styles.accentText}>
                {item.streakCount}일
              </strong>
            </div>
          </div>
        </div>
      </button>

      <div
        className={`${styles.stepCollapse} ${
          isExpanded ? styles.stepCollapseOpen : ""
        }`}
        aria-hidden={!isExpanded}
        inert={!isExpanded}
      >
        <div className={styles.stepCollapseInner}>
          <div className={styles.stepBody}>
            <WeeklyRatingCompare
              usedRating={avgScore}
              unusedRating={startAvgScore}
              usedWeeks={4}
              unusedWeeks={3}
            />
          </div>
        </div>
      </div>
    </article>
  );
}

export interface RoutineCopyCardProps {
  targetPeriod: RoutinePeriod;
  sourceRoutines: MergedSkinRoutine[];
  disabled?: boolean;
  className?: string;
}

function EmptyList({
  period,
}: {
  period: RoutineTab;
  oppositeRoutines: MergedSkinRoutine[];
}) {
  return (
    <div className={styles.emptyWrap}>
      <h2>{period === "am" ? "아침" : "저녁"} 루틴이 아직 없어요</h2>
      <LinkBtn href="/community" label="루틴 만들기" />
    </div>
  );
}

function StepList({
  period,
  items,
  oppositeItems,
  expandedKey,
  onToggleExpand,
}: {
  period: RoutineTab;
  items: MergedSkinRoutine[];
  oppositeItems: MergedSkinRoutine[];
  expandedKey: string | null;
  onToggleExpand: (key: string) => void;
}) {
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;

    el.classList.remove(styles.pageEnter);
    void el.offsetWidth;
    el.classList.add(styles.pageEnter);
  }, [period]);

  return (
    <>
      <div className={styles.sectionHeader}>
        <h2>{period === "am" ? "아침 단계" : "저녁 단계"}</h2>
      </div>

      <div
        ref={listRef}
        key={period}
        className={`${styles.stepList} ${styles.pageEnter}`}
        onAnimationEnd={(e) => {
          if (e.target === listRef.current) {
            e.currentTarget.classList.remove(styles.pageEnter);
          }
        }}
      >
        {items.length === 0 ? (
          <EmptyList period={period} oppositeRoutines={oppositeItems} />
        ) : (
          items.map((item, index) => {
            const stepKey = getStepKey(item, index);

            return (
              <StepCard
                key={stepKey}
                item={item}
                isExpanded={expandedKey === stepKey}
                onToggleExpand={() => onToggleExpand(stepKey)}
              />
            );
          })
        )}
      </div>
    </>
  );
}

export default function RoutineEditPage({ onAddStep }: RoutineEditPageProps) {
  void onAddStep;

  const { skinData, productMap, isLoading, isError } = useSkinWithProducts();
  const mergedRow = useMemo(
    () => mergeRoutineWithProducts(skinData, productMap),
    [skinData, productMap],
  );

  const [period, setPeriod] = useState<RoutineTab>("am");
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const [copiedAm] = useState<MergedSkinRoutine[] | null>(null);
  const [copiedPm] = useState<MergedSkinRoutine[] | null>(null);
  const wasLoadingRef = useRef(isLoading);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [pageEnter, setPageEnter] = useState(false);

  useEffect(() => {
    if (wasLoadingRef.current && !isLoading && !isError) {
      setPageEnter(true);
    }
    wasLoadingRef.current = isLoading;
  }, [isLoading, isError]);

  const amList: MergedSkinRoutine[] =
    copiedAm ?? (mergedRow.routineAm as MergedSkinRoutine[]);
  const pmList: MergedSkinRoutine[] =
    copiedPm ?? (mergedRow.routinePm as MergedSkinRoutine[]);

  const row = (Array.isArray(skinData) ? skinData[0] : skinData) as
    | SkinRecordRow
    | undefined;

  const items: MergedSkinRoutine[] = period === "am" ? amList : pmList;
  const oppositeItems: MergedSkinRoutine[] = period === "am" ? pmList : amList;
  const streakDays = Number(row?.streakDays ?? items[0]?.streakCount ?? 0);

  const handlePeriodChange = (nextPeriod: RoutineTab) => {
    if (nextPeriod === period) return;
    setPeriod(nextPeriod);
    setExpandedKey(null);
  };

  const handleToggleExpand = (key: string) => {
    setExpandedKey((prev) => (prev === key ? null : key));
  };

  return (
    <div className={styles.wrapper}>
      <div
        ref={containerRef}
        className={`${styles.container} ${pageEnter ? styles.pageEnter : ""}`}
        onAnimationEnd={(e) => {
          if (e.target === containerRef.current) {
            setPageEnter(false);
          }
        }}
      >
        <PeriodTabs
          period={period}
          amCount={amList.length}
          pmCount={pmList.length}
          onChange={handlePeriodChange}
        />
        <SummaryCard period={period} streakDays={streakDays} />
        <StepList
          period={period}
          items={items}
          oppositeItems={oppositeItems}
          expandedKey={expandedKey}
          onToggleExpand={handleToggleExpand}
        />
      </div>
    </div>
  );
}
