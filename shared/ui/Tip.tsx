import React from "react";
import styles from "./Tip.module.css";

interface TipProps {
  text?: string;
  className?: string;
}

/**
 * 체크박스 앞에 붙이는 작은 목표 팁.
 * 누르면 목표 문장과 이유가 말풍선으로 열린다.
 *
 * <label className={row}>
 *   <GoalTip goal={goal} progress={{ achieved: 3, target: 5 }} />
 *   <input type="checkbox" ... />
 *   <span>{step}</span>
 * </label>
 */
export const Tip = ({ text, className }: TipProps) => {
  if (!text) return null;

  return (
    <span className={[styles.wrap, className].filter(Boolean).join(" ")}>
      {text}
    </span>
  );
};
