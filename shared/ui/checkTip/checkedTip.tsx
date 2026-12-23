import React from "react";
import { CheckBox } from "../checkBox/CheckBox";
import { Tip } from "../Tip";
import styles from "./checkedTip.module.css";

interface CheckedTipProps {
  text?: string;
  checked: boolean;
  className?: string;
}

export const CheckedTip: React.FC<CheckedTipProps> = ({
  text,
  checked,
  className,
}) => {
  if (!text) return null;

  const wrapClassName = [
    styles.wrap,
    checked ? styles.isChecked : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={wrapClassName} data-checked={checked}>
      <CheckBox checked={checked} />
      <Tip
        text={text}
        className={`${className} ${checked ? styles.tipHighlight : ""}`}
      />
    </div>
  );
};
