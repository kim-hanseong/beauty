"use client";

import React, { useCallback, useId } from "react";
import styles from "./MealLogCard.module.css";
import { CheckedTip } from "@/shared/ui/checkTip/checkedTip";
import type { MealSlot } from "@/entities/skin-record/model";
import type { SuggestMapByField } from "@/shared/type/saveRecord";
import type { Emotion } from "@/features/charactor/ui/Character";
import { useMealSuggestionCheck } from "../../model/meal/useMealSuggestionCheck";
import { resolveSuggestionEmotions } from "../../model/meal/suggestionEmotion";
import type { MealValues } from "../../model/meal/mealSuggestion";
import { CameraIcon, MealSlotIcon } from "./MealLogIcons";

interface MealLogCardProps {
  dateLabel?: string;
  titleText?: string;
  breakfast: string;
  lunch: string;
  dinner: string;
  snack: string;
  onChange: (field: MealSlot, value: string) => void;
  onPhotoClick?: (field: MealSlot) => void;
  suggestByField: SuggestMapByField;
  setPing?: React.Dispatch<React.SetStateAction<number>>;
  setStartEmotion?: React.Dispatch<React.SetStateAction<Emotion>>;
  setEndEmotion?: React.Dispatch<React.SetStateAction<Emotion>>;
  onSuggestionCheck?: (id: string) => void;
}

interface MealMeta {
  key: MealSlot;
  label: string;
  subtitle: string;
  placeholder: string;
  toneClass: string;
}

const MEAL_ITEMS: MealMeta[] = [
  {
    key: "breakfast",
    label: "아침",
    subtitle: "하루의 시작",
    placeholder: "무엇을 드셨나요?",
    toneClass: styles.toneBreakfast,
  },
  {
    key: "lunch",
    label: "점심",
    subtitle: "한낮의 한 끼",
    placeholder: "무엇을 드셨나요?",
    toneClass: styles.toneLunch,
  },
  {
    key: "dinner",
    label: "저녁",
    subtitle: "하루의 마무리",
    placeholder: "무엇을 드셨나요?",
    toneClass: styles.toneDinner,
  },
  {
    key: "snack",
    label: "간식",
    subtitle: "출출할 때",
    placeholder: "간식이 있었나요?",
    toneClass: styles.toneSnack,
  },
];

/**
 * 하루 네 끼 입력 카드. 입력값은 부모가 소유하고,
 * 제안 달성 판정은 useMealSuggestionCheck가, 캐릭터 재생은 부모가 맡습니다.
 */
export const MealLogCard: React.FC<MealLogCardProps> = ({
  dateLabel,
  titleText = "오늘 뭐 드셨나요?",
  breakfast,
  lunch,
  dinner,
  snack,
  onChange,
  onPhotoClick,
  suggestByField,
  setPing,
  setStartEmotion,
  setEndEmotion,
  onSuggestionCheck,
}) => {
  const values: MealValues = {
    breakfast: breakfast ?? "",
    lunch: lunch ?? "",
    dinner: dinner ?? "",
    snack: snack ?? "",
  };
  const filledCount = MEAL_ITEMS.filter(
    (item) => values[item.key].trim().length > 0,
  ).length;

  /**
   * 새로 달성된 제안들을 부모에 알립니다.
   * 달성 기록은 끼니별로 전부 보내고, 캐릭터 연출은 한 번만 재생합니다.
   *
   * @param slots - 이번 입력으로 새로 달성된 끼니 목록
   */
  const handleAchieved = useCallback(
    (slots: MealSlot[]) => {
      slots.forEach((slot) => {
        const suggestionId = (
          suggestByField[slot] as { id?: string | number } | undefined
        )?.id;
        if (suggestionId != null) onSuggestionCheck?.(String(suggestionId));
      });

      const firstSuggestion = suggestByField[slots[0]];
      if (firstSuggestion) {
        const { startEmotion, endEmotion } =
          resolveSuggestionEmotions(firstSuggestion);
        setStartEmotion?.(startEmotion);
        setEndEmotion?.(endEmotion);
        setPing?.((n) => n + 1);
      }
    },
    [
      suggestByField,
      onSuggestionCheck,
      setPing,
      setStartEmotion,
      setEndEmotion,
    ],
  );

  const checkedState = useMealSuggestionCheck({
    values,
    suggestByField,
    debounceMs: 600,
    onAchieved: handleAchieved,
  });

  return (
    <section className={styles.wrapper}>
      <header className={styles.header}>
        {dateLabel && <p className={styles.dateLabel}>{dateLabel}</p>}
        <h2 className={styles.title}>{titleText}</h2>

        <div className={styles.progressRow}>
          <div className={styles.segments} aria-hidden>
            {MEAL_ITEMS.map((item) => (
              <span
                key={item.key}
                className={`${styles.segment} ${
                  values[item.key].trim() ? styles.segmentActive : ""
                }`}
              />
            ))}
          </div>
          <span className={styles.progressText}>
            {filledCount} / {MEAL_ITEMS.length} 기록
          </span>
        </div>
      </header>

      <div className={styles.cardList}>
        {MEAL_ITEMS.map((item) => (
          <MealFieldCard
            key={item.key}
            item={item}
            value={values[item.key]}
            tipTitle={suggestByField[item.key]?.title}
            tipChecked={checkedState[item.key]}
            onChange={onChange}
            onPhotoClick={onPhotoClick}
          />
        ))}
      </div>
    </section>
  );
};

interface MealFieldCardProps {
  item: MealMeta;
  value: string;
  tipTitle?: string;
  tipChecked: boolean;
  onChange: (field: MealSlot, value: string) => void;
  onPhotoClick?: (field: MealSlot) => void;
}

/** 끼니 하나의 입력 카드. 렌더링만 하고 판정 로직은 모릅니다. */
const MealFieldCard: React.FC<MealFieldCardProps> = ({
  item,
  value,
  tipTitle,
  tipChecked,
  onChange,
  onPhotoClick,
}) => {
  const inputId = useId();

  return (
    <div className={`${styles.mealCard} ${item.toneClass}`}>
      <div className={styles.cardTop}>
        <div className={styles.iconBadge}>
          <MealSlotIcon field={item.key} />
        </div>
        <div className={styles.labelGroup}>
          <label htmlFor={inputId} className={styles.mealLabel}>
            {item.label}
          </label>
          <span className={styles.mealSub}>{item.subtitle}</span>
        </div>
      </div>

      <div className={styles.inputRow}>
        <input
          id={inputId}
          type="text"
          placeholder={item.placeholder}
          value={value}
          onChange={(e) => onChange(item.key, e.target.value)}
          className={styles.textInput}
        />
        {onPhotoClick && (
          <button
            type="button"
            aria-label={`${item.label} 사진 추가`}
            onClick={() => onPhotoClick(item.key)}
            className={styles.photoBtn}
          >
            <CameraIcon />
          </button>
        )}
      </div>

      {tipTitle && (
        <div className={styles.tipWrap}>
          <CheckedTip text={tipTitle} checked={tipChecked} />
        </div>
      )}
    </div>
  );
};
