import { DateState } from "@/shared/type/date";
import React from "react";

interface UseSkinCalendarNavigationProps {
  setDateState: React.Dispatch<React.SetStateAction<DateState>>;
}

export function useSkinCalendarNavigation({
  setDateState,
}: UseSkinCalendarNavigationProps) {
  // 1. 이전 주(7일 전)로 이동하는 함수
  const handlePrevWeek = () => {
    setDateState((prev) => {
      const d = new Date(prev.year, prev.month - 1, prev.selectedDay);
      d.setDate(d.getDate() - 7);

      return {
        year: d.getFullYear(),
        month: d.getMonth() + 1,
        selectedDay: d.getDate(),
      };
    });
  };

  // 2. 다음 주(7일 후)로 이동하는 함수 (오늘 이후로 넘어가지 않도록 제한)
  const handleNextWeek = () => {
    setDateState((prev) => {
      // 1) 현재 선택된 날짜에서 7일 후 계산
      const d = new Date(prev.year, prev.month - 1, prev.selectedDay);
      d.setDate(d.getDate() + 7);

      // 2) 실제 오늘 날짜 (시간 정보 초기화)
      const today = new Date();
      // 3) 만약 7일 뒤의 날짜가 오늘보다 미래라면? -> 이동 차단 및 오늘(또는 현재 주 마지막)로 고정
      if (d > today) {
        // 💡 흔들리지 않는 절대적인 시스템 오늘 날짜(today)로 강제 고정
        return {
          year: today.getFullYear(),
          month: today.getMonth() + 1,
          selectedDay: today.getDate(),
        };
      }

      // 4) 과거/현재 주라면 정상적으로 7일 뒤 날짜로 업데이트
      return {
        year: d.getFullYear(),
        month: d.getMonth() + 1,
        selectedDay: d.getDate(),
      };
    });
  };

  return {
    handlePrevWeek,
    handleNextWeek,
  };
}
