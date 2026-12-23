import React from "react";
import styles from "./RecordModalStates.module.css";

interface RecordModalLoadingProps {
  dateText?: string;
}

export const RecordModalLoading: React.FC<RecordModalLoadingProps> = ({
  dateText = "",
}) => {
  return (
    <div
      className={styles.dlgload}
      aria-busy="true"
      aria-label="기록을 불러오는 중"
    >
      <div className={styles.mh}>
        <div>
          <small>{dateText}</small>
          <h3>저장된 기록</h3>
          <i className={`${styles.sk} ${styles.skBadge}`} />
        </div>
      </div>

      <div className={styles.mbody}>
        <div className={styles.stat}>
          <i className={`${styles.sk} ${styles.skStat}`} />
          <i className={`${styles.sk} ${styles.skStat}`} />
        </div>

        <div className={styles.mh4}>아침 세안</div>
        <div className={styles.chips}>
          <i
            className={`${styles.sk} ${styles.skChip}`}
            style={{ width: "76px" }}
          />
          <i
            className={`${styles.sk} ${styles.skChip}`}
            style={{ width: "52px" }}
          />
          <i
            className={`${styles.sk} ${styles.skChip}`}
            style={{ width: "68px" }}
          />
          <i
            className={`${styles.sk} ${styles.skChip}`}
            style={{ width: "60px" }}
          />
        </div>

        <div className={styles.mh4}>저녁 세안</div>
        <div className={styles.chips}>
          <i
            className={`${styles.sk} ${styles.skChip}`}
            style={{ width: "84px" }}
          />
          <i
            className={`${styles.sk} ${styles.skChip}`}
            style={{ width: "76px" }}
          />
          <i
            className={`${styles.sk} ${styles.skChip}`}
            style={{ width: "52px" }}
          />
          <i
            className={`${styles.sk} ${styles.skChip}`}
            style={{ width: "56px" }}
          />
          <i
            className={`${styles.sk} ${styles.skChip}`}
            style={{ width: "68px" }}
          />
        </div>

        <div className={styles.mh4}>식단</div>
        <i className={`${styles.sk} ${styles.skMeal}`} />
        <i className={`${styles.sk} ${styles.skMeal}`} />
        <i className={`${styles.sk} ${styles.skMeal}`} />

        <div className={styles.mh4}>피부 사진</div>
        <div className={styles.photos}>
          <i className={`${styles.sk} ${styles.skPhoto}`} />
          <i className={`${styles.sk} ${styles.skPhoto}`} />
          <i className={`${styles.sk} ${styles.skPhoto}`} />
        </div>

        <div className={styles.mh4}>특이사항</div>
        <i className={`${styles.sk} ${styles.skNote}`} />
      </div>
    </div>
  );
};
