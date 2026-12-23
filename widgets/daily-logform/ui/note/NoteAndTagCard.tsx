import React from "react";
import styles from "./NoteAndTagCard.module.css";
import { SkinConcern } from "@/shared/type/SkinConcern";

interface NoteAndTagCardProps {
  note: SkinConcern[];
  onTagToggle: (tag: SkinConcern) => void;
}

export const SKIN_CONCERN_LIST = [
  "여드름",
  "피부결",
  "모공",
  "붉은기",
  "건조함",
  "유분",
  "색소침착",
  "탄력",
  "민감함",
] as const satisfies readonly SkinConcern[];

export const NoteAndTagCard: React.FC<NoteAndTagCardProps> = ({
  note,
  onTagToggle,
}) => {
  return (
    <section className={styles.card}>
      <div className={styles.lb}>
        <label htmlFor="note">특이사항</label>
      </div>
      <div className={`chips ${styles.tags}`}>
        {SKIN_CONCERN_LIST.map((tag, idx) => {
          const isChecked = note.includes(tag);
          return (
            <React.Fragment key={tag}>
              <input
                type="checkbox"
                id={`t${idx}`}
                checked={isChecked}
                onChange={() => onTagToggle(tag)}
                className={styles.hiddenInput}
              />
              <label htmlFor={`t${idx}`} className={styles.chipLabel}>
                {tag}
              </label>
            </React.Fragment>
          );
        })}
      </div>
    </section>
  );
};
