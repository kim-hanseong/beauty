"use client";

import React, { useMemo, useRef, useState } from "react";
import styles from "./skinFilter.module.css";
import { SkinConcern } from "@/shared/type/SkinConcern";

export type SleepFilter = "lt5" | "m" | "ge7";
export type ConcernTone = "r" | "y" | "g";

export interface ConditionStressState {
  stressRange: [number, number] | null; // [min, max] (1~9)
  conditions: number[]; // 선택된 컨디션 점수들 (1~5)
}

interface FilterProps {
  stress: ConditionStressState;
  onStressChange: (next: ConditionStressState) => void;
  concern: SkinConcern[];
  onConcernChange: (next: SkinConcern[]) => void;
  matchCount?: number;
}

interface DraftState {
  sleep: SleepFilter | null;
  stressRange: [number, number] | null;
  conditions: number[];
  concerns: SkinConcern[];
}

type ActiveChipKey = "sleep" | "stressRange" | "conditions" | "concern";
type PresetType = "trouble" | "lowCond" | "lowSleep" | "highStress";

const CONCERNS: [SkinConcern, ConcernTone][] = [
  ["여드름", "r"],
  ["붉은기", "r"],
  ["민감함", "r"],
  ["건조함", "y"],
  ["유분", "y"],
  ["모공", "g"],
  ["피부결", "g"],
  ["색소침착", "g"],
  ["탄력", "g"],
];

const SLEEP_OPTIONS: [SleepFilter, string][] = [
  ["lt5", "5시간 미만"],
  ["m", "5~7시간"],
  ["ge7", "7시간 이상"],
];

const SLEEP_LABELS: Record<SleepFilter, string> = {
  lt5: "수면 5h 미만",
  m: "수면 5~7h",
  ge7: "수면 7h 이상",
};

const CONDITION_OPTIONS: [number, string][] = [
  [1, "심각"],
  [2, "나쁨"],
  [3, "보통"],
  [4, "양호"],
  [5, "최상"],
];

const PRESET_OPTIONS: [PresetType, string][] = [
  ["trouble", "트러블 있는 날"],
  ["lowCond", "컨디션 낮은 날"],
  ["lowSleep", "수면 부족한 날"],
  ["highStress", "스트레스 높은 날"],
];

const createEmptyDraft = (): DraftState => ({
  sleep: null,
  stressRange: null,
  conditions: [],
  concerns: [],
});

const buildDraftFromProps = (
  sleep: SleepFilter | null,
  stress: ConditionStressState,
  concern: SkinConcern[],
): DraftState => ({
  sleep,
  stressRange: stress.stressRange
    ? [stress.stressRange[0], stress.stressRange[1]]
    : null,
  conditions: [...stress.conditions],
  concerns: [...concern],
});

/* ------------------------------------------------------------------ */
/* 컴포지션 하위 컴포넌트                                              */
/* ------------------------------------------------------------------ */

const FilterTriggerButton = ({
  activeCount,
  onClick,
}: {
  activeCount: number;
  onClick: () => void;
}) => (
  <button
    type="button"
    className={`${styles.fb} ${activeCount > 0 ? styles.on : ""}`}
    aria-haspopup="dialog"
    onClick={onClick}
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
      <path d="M4 6h16M7 12h10M10 18h4" />
    </svg>
    필터
    {activeCount > 0 && <b>{activeCount}</b>}
  </button>
);

const ActiveChipList = ({
  chips,
  onRemove,
}: {
  chips: { key: ActiveChipKey; label: string }[];
  onRemove: (key: ActiveChipKey) => void;
}) => (
  <div className={styles.cs}>
    <div className={styles.cr}>
      {chips.length > 0 && (
        <div className={styles.cs}>
          <div className={styles.cr}>
            {chips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                className={styles.ac}
                aria-label={`${chip.label} 해제`}
                onClick={() => onRemove(chip.key)}
              >
                {chip.label}
                <i>✕</i>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  </div>
);

const FilterSheetHeader = ({ onReset }: { onReset: () => void }) => (
  <div className={styles.shh}>
    <div className={styles.grab} />
    <div className={styles.hd}>
      <h3 id="filter-sheet-title">필터</h3>
      <button type="button" className={styles.rs} onClick={onReset}>
        초기화
      </button>
    </div>
  </div>
);

const PresetSection = ({
  onApplyPreset,
}: {
  onApplyPreset: (type: PresetType) => void;
}) => (
  <div className={styles.pr}>
    {PRESET_OPTIONS.map(([type, label]) => (
      <button
        key={type}
        type="button"
        className={styles.pc}
        onClick={() => onApplyPreset(type)}
      >
        {label}
      </button>
    ))}
  </div>
);

const SleepFilterSection = ({
  value,
  onChange,
}: {
  value: SleepFilter | null;
  onChange: (next: SleepFilter | null) => void;
}) => (
  <div className={styles.sec}>
    <div className={styles.sh2}>
      <b>수면</b>
      <small>하룻밤 수면 시간</small>
    </div>
    <div className={styles.chips}>
      {SLEEP_OPTIONS.map(([id, label]) => (
        <button
          key={id}
          type="button"
          className={styles.chip}
          aria-pressed={value === id}
          onClick={() => onChange(value === id ? null : id)}
        >
          {label}
        </button>
      ))}
    </div>
  </div>
);

const StressFilterSection = ({
  range,
  onClickValue,
}: {
  range: [number, number] | null;
  onClickValue: (value: number) => void;
}) => (
  <div className={styles.sec}>
    <div className={styles.sh2}>
      <b>스트레스</b>
      <span className={styles.bg}>
        {range
          ? range[0] === range[1]
            ? `${range[0]}단계`
            : `${range[0]} ~ ${range[1]}단계`
          : "전체"}
      </span>
    </div>
    <div className={styles.sg}>
      {Array.from({ length: 9 }, (_, idx) => idx + 1).map((num) => {
        const inRange = !!range && num >= range[0] && num <= range[1];
        const isEdge = !!range && (num === range[0] || num === range[1]);
        const toneClass = num >= 7 ? styles.c : num >= 4 ? styles.b : styles.a;

        return (
          <button
            key={num}
            type="button"
            className={`${toneClass} ${inRange ? styles.in : ""} ${isEdge ? styles.ed : ""}`}
            aria-pressed={inRange}
            onClick={() => onClickValue(num)}
          >
            {num}
          </button>
        );
      })}
    </div>
  </div>
);

const ConditionFilterSection = ({
  selected,
  onToggle,
}: {
  selected: number[];
  onToggle: (score: number) => void;
}) => (
  <div className={styles.sec}>
    <div className={styles.sh2}>
      <b>피부 컨디션</b>
      <small>복수 선택 가능</small>
    </div>
    <div className={styles.cd}>
      {CONDITION_OPTIONS.map(([score, label]) => (
        <button
          key={score}
          type="button"
          className={score <= 2 ? styles.lo : undefined}
          aria-pressed={selected.includes(score)}
          onClick={() => onToggle(score)}
        >
          {score}점<small>{label}</small>
        </button>
      ))}
    </div>
  </div>
);

const ConcernFilterSection = ({
  selected,
  onToggle,
}: {
  selected: SkinConcern[];
  onToggle: (name: SkinConcern) => void;
}) => (
  <div className={styles.sec}>
    <div className={styles.sh2}>
      <b>피부 고민</b>
      <small>
        {selected.length > 0 ? `${selected.length}개 선택` : "전체"}
      </small>
    </div>
    <div className={styles.chips}>
      {CONCERNS.map(([name, tone]) => (
        <button
          key={name}
          type="button"
          className={`${styles.chip} ${styles[tone]}`}
          aria-pressed={selected.includes(name)}
          onClick={() => onToggle(name)}
        >
          <i />
          {name}
        </button>
      ))}
    </div>
  </div>
);

const FilterSheetFooter = ({
  matchCount,
  onApply,
}: {
  matchCount?: number;
  onApply: () => void;
}) => (
  <div className={styles.ft}>
    <button type="button" className={styles.go} onClick={onApply}>
      {typeof matchCount === "number"
        ? `기록 ${matchCount}개 보기`
        : "기록 보기"}
    </button>
  </div>
);

/* ------------------------------------------------------------------ */
/* 조립 컨테이너                                                       */
/* ------------------------------------------------------------------ */

export const ArchiveFilterView: React.FC<FilterProps> = ({
  stress,
  onStressChange,
  concern,
  onConcernChange,
  matchCount,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [sleep, setSleep] = useState<SleepFilter | null>(null);
  const [draft, setDraft] = useState<DraftState>(() =>
    buildDraftFromProps(null, stress, concern),
  );
  const [stressStep, setStressStep] = useState<"start" | "end">("start");

  const activeCount = useMemo(() => {
    return (
      (sleep ? 1 : 0) +
      (stress.stressRange ? 1 : 0) +
      (stress.conditions.length > 0 ? 1 : 0) +
      (concern.length > 0 ? 1 : 0)
    );
  }, [sleep, stress, concern]);

  const activeChips = useMemo(() => {
    const chips: { key: ActiveChipKey; label: string }[] = [];

    if (sleep) {
      chips.push({ key: "sleep", label: SLEEP_LABELS[sleep] });
    }
    if (stress.stressRange) {
      const [min, max] = stress.stressRange;
      chips.push({
        key: "stressRange",
        label: `스트레스 ${min === max ? min : `${min}~${max}`}`,
      });
    }
    if (stress.conditions.length > 0) {
      const sorted = [...stress.conditions].sort((a, b) => a - b).join("·");
      chips.push({ key: "conditions", label: `컨디션 ${sorted}점` });
    }
    if (concern.length > 0) {
      chips.push({
        key: "concern",
        label: `고민 ${concern[0]}${concern.length > 1 ? ` 외 ${concern.length - 1}` : ""}`,
      });
    }

    return chips;
  }, [sleep, stress, concern]);

  const openSheet = () => {
    setDraft(buildDraftFromProps(sleep, stress, concern));
    setStressStep("start");
    dialogRef.current?.showModal();
  };

  const handleDialogClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      dialogRef.current.close();
    }
  };

  const removeChip = (key: ActiveChipKey) => {
    if (key === "sleep") {
      setSleep(null);
    } else if (key === "stressRange") {
      onStressChange({ ...stress, stressRange: null });
    } else if (key === "conditions") {
      onStressChange({ ...stress, conditions: [] });
    } else if (key === "concern") {
      onConcernChange([]);
    }
  };

  const applyPreset = (type: PresetType) => {
    setDraft((prev) => {
      if (type === "trouble") {
        return {
          ...prev,
          concerns: ["여드름", "붉은기", "민감함"] as SkinConcern[],
        };
      }
      if (type === "lowCond") {
        return { ...prev, conditions: [1, 2] };
      }
      if (type === "lowSleep") {
        return { ...prev, sleep: "lt5" };
      }
      setStressStep("start");
      return { ...prev, stressRange: [7, 9] };
    });
  };

  const handleStressClick = (value: number) => {
    setDraft((prev) => {
      if (!prev.stressRange || stressStep === "start") {
        setStressStep("end");
        return { ...prev, stressRange: [value, value] };
      }
      const start = prev.stressRange[0];
      setStressStep("start");
      return {
        ...prev,
        stressRange: value < start ? [value, start] : [start, value],
      };
    });
  };

  const toggleCondition = (score: number) => {
    setDraft((prev) => ({
      ...prev,
      conditions: prev.conditions.includes(score)
        ? prev.conditions.filter((item) => item !== score)
        : [...prev.conditions, score],
    }));
  };

  const toggleConcern = (name: SkinConcern) => {
    setDraft((prev) => ({
      ...prev,
      concerns: prev.concerns.includes(name)
        ? prev.concerns.filter((item) => item !== name)
        : [...prev.concerns, name],
    }));
  };

  const handleReset = () => {
    setDraft(createEmptyDraft());
    setStressStep("start");
  };

  const handleApply = () => {
    setSleep(draft.sleep);
    onStressChange({
      stressRange: draft.stressRange
        ? [draft.stressRange[0], draft.stressRange[1]]
        : null,
      conditions: [...draft.conditions],
    });
    onConcernChange([...draft.concerns]);
    dialogRef.current?.close();
  };

  return (
    <main className={styles.app}>
      <div className={styles.fr}>
        <FilterTriggerButton activeCount={activeCount} onClick={openSheet} />
        <ActiveChipList chips={activeChips} onRemove={removeChip} />
      </div>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby="filter-sheet-title"
        onClick={handleDialogClick}
      >
        <div className={styles.sh}>
          <FilterSheetHeader onReset={handleReset} />

          <div className={styles.bd}>
            <PresetSection onApplyPreset={applyPreset} />
            <SleepFilterSection
              value={draft.sleep}
              onChange={(next) =>
                setDraft((prev) => ({ ...prev, sleep: next }))
              }
            />
            <StressFilterSection
              range={draft.stressRange}
              onClickValue={handleStressClick}
            />
            <ConditionFilterSection
              selected={draft.conditions}
              onToggle={toggleCondition}
            />
            <ConcernFilterSection
              selected={draft.concerns}
              onToggle={toggleConcern}
            />
          </div>

          <FilterSheetFooter matchCount={matchCount} onApply={handleApply} />
        </div>
      </dialog>
    </main>
  );
};
