"use client";

import React from "react";
import styles from "./saveBtn.module.css";

export type SubmitButtonVariant = "primary" | "accent" | "danger";

export interface SubmitButtonProps {
  title: string;
  onSubmit?: (
    e: React.FormEvent<HTMLButtonElement> | React.MouseEvent<HTMLButtonElement>,
  ) => void | Promise<void>;
  isSubmitting?: boolean;
  disabled?: boolean;
  submittingLabel?: string;
  variant?: SubmitButtonVariant;
  fullWidth?: boolean;
  type?: "submit" | "button";
  className?: string;
}

export const SubmitButton: React.FC<SubmitButtonProps> = ({
  title,
  onSubmit,
  isSubmitting = false,
  disabled = false,
  submittingLabel,
  variant = "primary",
  fullWidth = true,
  type = "submit",
  className = "",
}) => {
  const isDisabled = disabled || isSubmitting;

  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isDisabled) return;

    // type="submit"일 때는 폼의 onSubmit과 중복 실행되지 않도록 form이 없을 때만 직접 호출하거나,
    // 버튼 클릭 핸들러로 직접 동작하게 할 수 있습니다.
    if (type !== "submit" && onSubmit) {
      e.preventDefault();
      await onSubmit(e);
    }
  };

  const handleSubmitEvent = async (e: React.FormEvent<HTMLButtonElement>) => {
    if (isDisabled) {
      e.preventDefault();
      return;
    }
    if (onSubmit) {
      await onSubmit(e);
    }
  };

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-disabled={isDisabled}
      aria-busy={isSubmitting}
      onClick={handleClick}
      onSubmit={handleSubmitEvent}
      className={[
        styles.saveButton,
        styles[variant],
        fullWidth ? styles.fullWidth : "",
        isSubmitting ? styles.submitting : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {isSubmitting ? (
        <>
          <span className={styles.spinner} aria-hidden="true" />
          <span>{submittingLabel ?? `${title} 중...`}</span>
        </>
      ) : (
        <span>{title}</span>
      )}
    </button>
  );
};
