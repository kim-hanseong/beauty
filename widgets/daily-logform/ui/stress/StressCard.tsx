import React, { useState } from "react";
import styles from "./StressCard.module.css";
import { SuggestMapByField } from "../../model/firstSuggest";
import { Tip } from "@/shared/ui/Tip";

interface StressBarProps {
  value?: number; // 현재 선택된 값 (1~5)
  onChange?: (value: number) => void; // 값 변경 시 호출되는 콜백
  disabled?: boolean; // 비활성화 여부 (로딩 중 등)
  suggestByField: SuggestMapByField;
}

const STRESS_LABELS = [
  "",
  "아주 편안해요",
  "편안한 편이에요",
  "보통이에요",
  "스트레스가 많아요",
  "많이 힘들어요",
];

// 점수에 따른 CSS 톤 색상 변수 매핑
const getToneColor = (val: number) => {
  if (val <= 2) return "var(--ok, #7fb59d)";
  if (val === 3) return "var(--mid, #d8b858)";
  return "var(--warn, #d98a82)";
};

export const StressBar: React.FC<StressBarProps> = ({
  value = 0,
  onChange,
  disabled = false,
  suggestByField,
}) => {
  const [currentVal, setCurrentVal] = useState<number>(value);
  const [hoverVal, setHoverVal] = useState<number>(0);

  // 라디오 그룹을 위한 고유 ID 생성
  const [uid] = useState(() => "s" + Math.random().toString(36).slice(2, 7));

  const activeValue = hoverVal || currentVal;
  const toneColor = activeValue ? getToneColor(activeValue) : getToneColor(1);

  const handleChange = (n: number) => {
    if (disabled) return;
    setCurrentVal(n);
    setHoverVal(0);
    onChange?.(n);
  };

  return (
    <section
      className={styles.card}
      style={{ "--tone": toneColor } as React.CSSProperties}
    >
      <div className={styles.lb}>
        스트레스 지수
        <em>1 낮음 · 5 높음</em>
      </div>

      <div className={`${styles.read} ${activeValue ? styles.has : ""}`}>
        <b>{activeValue || "-"}</b>
        <span>
          {activeValue
            ? STRESS_LABELS[activeValue]
            : "오늘 스트레스는 어땠나요?"}
        </span>
      </div>
      {suggestByField.stressScore && (
        <Tip text={suggestByField.stressScore.title} />
      )}
      <div
        className={`${styles.bars} ${disabled ? styles.off : ""}`}
        role="radiogroup"
        aria-label="스트레스 지수"
        onMouseLeave={() => !disabled && setHoverVal(0)}
      >
        {[1, 2, 3, 4, 5].map((n) => {
          const isOn = n <= currentVal;
          const isCur = n === currentVal;
          const isPreview =
            !disabled &&
            hoverVal > 0 &&
            (hoverVal > currentVal
              ? n <= hoverVal && n > currentVal
              : n <= hoverVal);

          return (
            <label
              key={n}
              className={`
                ${styles.opt}
                ${isOn ? styles.on : ""}
                ${isCur ? styles.cur : ""}
                ${isPreview ? styles.pv : ""}
              `}
              onMouseEnter={() => !disabled && setHoverVal(n)}
            >
              <input
                type="radio"
                name={uid}
                value={n}
                checked={currentVal === n}
                disabled={disabled}
                onChange={() => handleChange(n)}
              />
              <span className={styles.bar} />
              <small>{n}</small>
            </label>
          );
        })}
      </div>
    </section>
  );
};
