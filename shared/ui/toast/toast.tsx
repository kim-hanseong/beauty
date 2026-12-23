import styles from "./toast.module.css";
import { ToastStatus } from "./toastContext";

interface ToastProps {
  message: string;
  status: ToastStatus;
}

const STATUS_LABEL: Record<ToastStatus, string> = {
  success: "성공",
  failure: "실패",
  error: "오류",
};

function ToastIcon({ status }: { status: ToastStatus }) {
  return (
    <div className={`${styles.iconCircle} ${styles[status]}`}>
      <svg
        viewBox="0 0 24 24"
        className={styles.icon}
        fill="none"
        aria-hidden="true"
      >
        {status === "success" && (
          <path className={styles.draw} d="M5 12.5L10 17L19 7" />
        )}

        {status === "failure" && (
          <path className={styles.draw} d="M7 7L17 17M17 7L7 17" />
        )}

        {status === "error" && (
          <>
            <path className={styles.draw} d="M12 5V13" />
            <path className={styles.draw} d="M12 17V17.5" />
          </>
        )}
      </svg>
    </div>
  );
}

export default function Toast({ message, status }: ToastProps) {
  return (
    <div
      className={`${styles.toast} ${styles[status]}`}
      role="status"
      aria-live="polite"
    >
      <ToastIcon status={status} />

      <span className={styles.message}>{message}</span>
    </div>
  );
}
