"use client";

import React from "react";
import styles from "./toggleBtn.module.css";

export interface ToggleSwitchProps {
  checked: boolean;
  onChange: () => void;
  ariaLabel: string;
  disabled?: boolean;
  className?: string;
}

export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  checked,
  onChange,
  ariaLabel,
  disabled = false,
  className = "",
}) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={onChange}
      className={`${styles.switchBtn} ${
        checked ? styles.switchBtnChecked : ""
      } ${className}`.trim()}
    >
      <span className={styles.switchThumb} />
    </button>
  );
};
