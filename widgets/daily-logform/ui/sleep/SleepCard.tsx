import React from "react";
import styles from "./SleepCard.module.css";
import { SuggestMapByField } from "../../model/firstSuggest";
import { Tip } from "@/shared/ui/Tip";

interface SleepCardProps {
  sleep?: number;
  onSleepChange: (value: number) => void;
  suggestByField: SuggestMapByField;
}

export const SleepCard: React.FC<SleepCardProps> = ({
  sleep,
  onSleepChange,
  suggestByField,
}) => {
  return (
    <section className={styles.card}>
      <label htmlFor="sleep" className={styles.cardLabel}>
        수면 시간 <em>어젯밤</em>
      </label>

      <div className={styles.big}>
        <span>{sleep}</span>
        <small>시간</small>
      </div>
      <input
        type="range"
        id="sleep"
        min="0"
        max="12"
        step="0.5"
        value={sleep}
        onChange={(e) => onSleepChange(Number(e.target.value))}
        className={styles.rangeInput}
        aria-label="수면 시간"
      />
      <div className={styles.scale}>
        <span>0</span>
        <span>6</span>
        <span>12</span>
      </div>
      {suggestByField.sleepHours && (
        <Tip text={suggestByField.sleepHours.title} className={styles.txt} />
      )}
    </section>
  );
};
