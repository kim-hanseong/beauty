"use client";

import React from "react";
import styles from "./Note.module.css";

interface NoteTextareaProps {
  value?: string;
  onChange?: (value: string) => void;
  maxLength?: number;
}

export const NoteTextarea: React.FC<NoteTextareaProps> = ({
  value = "",
  onChange,
  maxLength = 300,
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange?.(e.target.value);
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <label htmlFor="noteInfo">특이사항 메모</label>
        <span className={styles.counter}>
          {(value ?? "").length}/{maxLength}
        </span>
      </div>

      <textarea
        id="noteInfo"
        name="noteInfo"
        rows={4}
        maxLength={maxLength}
        value={value ?? ""}
        onChange={handleChange}
        placeholder="오늘 피부에서 느낀 점이나 평소와 다른 점을 적어 주세요..."
        className={styles.textarea}
      />
    </div>
  );
};
