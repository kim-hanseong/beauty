import React, { useMemo } from "react";
import styles from "./RoutineCheckCard.module.css";
import { useModalStack } from "@/app/provider/modal-context";
import { RoutineEmpty } from "./RoutineEmpty";
import { RoutineSkeleton } from "./RoutineSkeleton";
import { RoutineError } from "./RoutineError";
import { MODAL_KEYS } from "@/shared/lib/modalkeys";
import { CheckedTip } from "@/shared/ui/checkTip/checkedTip";
import { RoutineTab, SkinProductBase } from "@/entities/skin-record/model";
import {
  CosmeticCategory,
  SuggestedIngredient,
} from "@/shared/type/SkinConcern";
import { SuggestMapByField } from "@/shared/type/saveRecord";
import { useRoutineQuery } from "../../model/useRoutineQuery";
import {
  countCompletedSteps,
  createCheckedTitleSet,
  hasCheckedSuggestionTarget,
  normalizeRoutineTitle,
} from "../../model/routineChecked";
import { useSuggestionCheckTrigger } from "../../model/useSuggestionCheckTrigger";
import RoutineEditModal from "../Modal/WashRoutine/WashRoutineEditModal";

interface WashRoutineCardProps {
  currentTab: RoutineTab;
  onTabChange: (tab: RoutineTab) => void;
  checkedSteps: {
    am: SkinProductBase[];
    pm: SkinProductBase[];
  };
  onStepToggle: (
    tab: RoutineTab,
    title: string,
    ingredients: SuggestedIngredient[],
    category: CosmeticCategory,
  ) => void;
  suggestByField: SuggestMapByField;
  onSuggestionCheck?: (id: string) => void;
}

export const RoutineCheckCard: React.FC<WashRoutineCardProps> = ({
  currentTab,
  onTabChange,
  checkedSteps,
  onStepToggle,
  suggestByField,
  onSuggestionCheck,
}) => {
  const { openModal, closeModal } = useModalStack();
  const { data: routine, isLoading, error, refetch } = useRoutineQuery();

  const currentData = useMemo(
    () => ({
      am: Array.isArray(routine?.routineAm) ? routine.routineAm : [],
      pm: Array.isArray(routine?.routinePm) ? routine.routinePm : [],
    }),
    [routine],
  );

  const steps = currentData[currentTab];
  const currentSuggestion =
    currentTab === "am" ? suggestByField.routineAm : suggestByField.routinePm;

  const checkedTitleSet = useMemo(
    () => createCheckedTitleSet(checkedSteps[currentTab] ?? []),
    [checkedSteps, currentTab],
  );

  const hasCheckedTarget = hasCheckedSuggestionTarget(
    steps,
    checkedTitleSet,
    currentSuggestion?.ingredients,
  );
  const completedCount = countCompletedSteps(steps, checkedTitleSet);

  useSuggestionCheckTrigger({
    scopeKey: currentTab,
    isChecked: hasCheckedTarget,
    isReady: !isLoading && !error,
    suggestionId: currentSuggestion?.id,
    onAchieved: onSuggestionCheck,
  });

  const handleOpenReviewModal = () => {
    openModal(
      MODAL_KEYS.WASH_ROUTINE_EDIT,
      <RoutineEditModal
        currentTab={currentTab}
        currentData={currentData}
        onClose={closeModal}
        suggestByField={suggestByField}
      />,
    );
  };

  return (
    <section className={styles.card}>
      <div className={styles.lb}>
        세안 루트
        <button
          type="button"
          className={styles.lnk}
          onClick={handleOpenReviewModal}
        >
          루트 편집
        </button>
      </div>

      <RoutineTabs currentTab={currentTab} onTabChange={onTabChange} />

      <div className={styles.wl}>
        {isLoading ? (
          <RoutineSkeleton />
        ) : error ? (
          <RoutineError onRetry={() => refetch()} />
        ) : steps.length === 0 ? (
          <RoutineEmpty
            tabLabel={currentTab === "am" ? "아침" : "저녁"}
            onCreate={handleOpenReviewModal}
          />
        ) : (
          steps.map((step, i) => (
            <RoutineStepItem
              key={`${normalizeRoutineTitle(step.title)}-${i}`}
              step={step}
              index={i}
              isChecked={checkedTitleSet.has(normalizeRoutineTitle(step.title))}
              onToggle={() => {
                if (!step.category) return;
                onStepToggle(
                  currentTab,
                  step.title,
                  step.ingredients ?? [],
                  step.category,
                );
              }}
            />
          ))
        )}

        {currentSuggestion && (
          <CheckedTip
            text={currentSuggestion.title}
            checked={hasCheckedTarget}
          />
        )}
      </div>

      <div className={styles.route}>
        {`${completedCount} / ${steps.length} 단계 완료`}
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* 하위 컴포넌트: 이 카드 전용 렌더링이라 파일 안에 둔다                   */
/* ------------------------------------------------------------------ */

interface RoutineTabsProps {
  currentTab: RoutineTab;
  onTabChange: (tab: RoutineTab) => void;
}

const TABS: Array<{ tab: RoutineTab; label: string }> = [
  { tab: "am", label: "아침 세안" },
  { tab: "pm", label: "저녁 세안" },
];

const RoutineTabs = ({ currentTab, onTabChange }: RoutineTabsProps) => (
  <div className={styles.tabs}>
    {TABS.map(({ tab, label }) => (
      <button
        key={tab}
        type="button"
        className={`${styles.tab} ${currentTab === tab ? styles.on : ""}`}
        aria-pressed={currentTab === tab}
        onClick={() => onTabChange(tab)}
      >
        {label}
      </button>
    ))}
  </div>
);

interface RoutineStepItemProps {
  step: SkinProductBase;
  index: number;
  isChecked: boolean;
  onToggle: () => void;
}

const RoutineStepItem = ({ step, index, isChecked }: RoutineStepItemProps) => {
  return (
    <div style={{ marginBottom: "6px" }}>
      <div
        className={styles.step}
        style={{
          background: isChecked ? "var(--soft)" : undefined,
          borderColor: isChecked ? "var(--accent)" : undefined,
        }}
      >
        <span
          className={styles.stepNum}
          style={{
            background: isChecked ? "var(--accent)" : undefined,
            color: isChecked ? "#fff" : undefined,
          }}
        >
          {index + 1}
        </span>
        <div className={styles.titleWrap}>
          <p>{step.title}</p>
        </div>
      </div>
    </div>
  );
};
