"use client";

import styles from "./profileEditError.module.css";

interface ProfileFetchErrorProps {
  message?: string;
  description?: string;
  isRetrying?: boolean;
  onRetry: () => void;
  onContact?: () => void;
}

export function ProfileFetchError({
  message = "프로필을 불러오지 못했어요",
  description = "인터넷 연결을 확인하고 다시 불러와 주세요",
  isRetrying = false,
  onRetry,
  onContact,
}: ProfileFetchErrorProps) {
  return (
    <div className={styles.page} role="alert" aria-live="assertive">
      <div className={styles.card}>
        <div className={styles.avatar} aria-hidden="true">
          🐶
        </div>

        <h2 className={styles.title}>{message}</h2>
        <p className={styles.description}>{description}</p>

        <button
          type="button"
          className={styles.retryBtn}
          onClick={onRetry}
          disabled={isRetrying}
        >
          {isRetrying ? "다시 불러오는 중..." : "다시 불러오기"}
        </button>

        {onContact ? (
          <button
            type="button"
            className={styles.contactLink}
            onClick={onContact}
          >
            계속 안 되면 문의하기
          </button>
        ) : (
          <a href="/support" className={styles.contactLink}>
            계속 안 되면 문의하기
          </a>
        )}
      </div>
    </div>
  );
}
