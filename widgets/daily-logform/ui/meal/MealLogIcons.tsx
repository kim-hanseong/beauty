import React from "react";
import type { MealSlot } from "@/entities/skin-record/model";

/**
 * 끼니별 아이콘. 장식 요소라 스크린 리더에서는 숨깁니다.
 *
 * @param props.field - 끼니 구분
 */
export const MealSlotIcon: React.FC<{ field: MealSlot }> = ({ field }) => {
  if (field === "breakfast") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M4 17H20M6 17C6 13.6863 8.68629 11 12 11C15.3137 11 18 13.6863 18 17M12 4V7M5.6 7.6L7.8 9.8M18.4 7.6L16.2 9.8"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (field === "lunch") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
        <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
        <path
          d="M12 3V5M12 19V21M3 12H5M19 12H21M5.6 5.6L7 7M17 17L18.4 18.4M18.4 5.6L17 7M7 17L5.6 18.4"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (field === "dinner") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M18.5 14.8C17.2 15.6 15.6 16 14 16C9.58172 16 6 12.4183 6 8C6 6.4 6.47 4.9 7.28 3.65C4.83 4.86 3.15 7.36 3.15 10.25C3.15 14.33 6.46 17.65 10.55 17.65C13.85 17.65 16.65 15.49 17.63 12.5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="9.5" cy="9.5" r="1" fill="currentColor" />
      <circle cx="14.5" cy="10" r="1" fill="currentColor" />
      <circle cx="11" cy="14" r="1" fill="currentColor" />
      <circle cx="15" cy="14.5" r="1" fill="currentColor" />
    </svg>
  );
};

/** 사진 추가 버튼 아이콘. 버튼의 aria-label이 의미를 전달합니다. */
export const CameraIcon: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
    <path
      d="M4 8.5C4 7.39543 4.89543 6.5 6 6.5H7.6L9.1 4.5H14.9L16.4 6.5H18C19.1046 6.5 20 7.39543 20 8.5V17.5C20 18.6046 19.1046 19.5 18 19.5H6C4.89543 19.5 4 18.6046 4 17.5V8.5Z"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="13" r="3.2" stroke="currentColor" strokeWidth="1.7" />
  </svg>
);
