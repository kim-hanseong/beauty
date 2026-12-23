import type { ButtonHTMLAttributes } from "react";
import styles from "./closeBtn.module.css";

export interface CloseBtnProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "type" | "onClick"
> {
  onClose: () => void;
  ariaLabel?: string;
}

export function CloseBtn({
  onClose,
  ariaLabel = "닫기",
  className,
  ...rest
}: CloseBtnProps) {
  const combinedClassName = className
    ? `${styles.iconCircleBtn} ${className}`
    : styles.iconCircleBtn;

  return (
    <button
      type="button"
      className={combinedClassName}
      aria-label={ariaLabel}
      onClick={onClose}
      {...rest}
    >
      ✕
    </button>
  );
}
