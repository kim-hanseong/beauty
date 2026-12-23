import styles from "./PhotoUploadStates.module.css";

export const PhotoUploadSkeleton = () => {
  return (
    <section className={styles.card}>
      <div className={styles.lb}>
        피부 사진
        <span className={`${styles.pill} ${styles.sk}`} />
      </div>
      <div className={styles.thumbs}>
        <div className={`${styles.thumb} ${styles.sk}`} />
        <div className={`${styles.thumb} ${styles.sk}`} />
        <div className={`${styles.thumb} ${styles.sk}`} />
      </div>
    </section>
  );
};
