import { Card } from "@/shared/ui/Card";
import { SkinCalendarHeader } from "./SkinCalendarHeader";
import { SkinCalendarGrid } from "./SkinCalendarGrid";
import { SkinCalendarLegend } from "./SkinCalendarLegend";
import { useMonthRecords } from "../model/useMonthRecords";
import { useModalStack } from "@/app/provider/modal-context";
import { RecordDetailModal } from "./modal/RecordDetailModal";
import { MODAL_KEYS } from "@/shared/lib/modalkeys";
import { getMonthFlags } from "../model/getMonthFlags";
import { createSkinCalendarNavigation } from "../model/useSkinCalendarNavigation";
import { SkinCalendarErrorBar } from "./SkinCalendarErrorBar";
import { getCachedWeeks } from "../model/calendarCache";
import { SkinCalendarEmptyBar } from "./SkinCalendarEmptyBar";

export interface SkinCalendarWidgetProps {
  year: number;
  month: number;
  selectedDay: number;
  onMonthChange: (year: number, month: number) => void;
  onDaySelect: (day: number, formattedDate: string) => void;
}

export const SkinCalendarWidget: React.FC<SkinCalendarWidgetProps> = ({
  year,
  month,
  selectedDay,
  onMonthChange,
  onDaySelect,
}) => {
  const { openModal } = useModalStack();

  // 2. 순수 계산
  const { today, isCurrentMonthYear, isFutureMonth, isMinMonth, isMaxMonth } =
    getMonthFlags(year, month);
  const grid = getCachedWeeks(year, month);

  // 3. 서버 데이터
  const { recordMap, isLoading, isError, refetch } = useMonthRecords(
    year,
    month,
  );

  // 4. 사용자 행동
  const { handlePrevMonth, handleNextMonth } = createSkinCalendarNavigation({
    year,
    month,
    isMinMonth,
    isMaxMonth,
    onMonthChange,
  });

  const handleDayClick = (day: number) => {
    const monthStr = String(month).padStart(2, "0");
    const dayStr = String(day).padStart(2, "0");
    const formattedDateStr = `${year}-${monthStr}-${dayStr}`;

    onDaySelect(day, formattedDateStr);

    openModal(
      MODAL_KEYS.RECORD_DETAIL,
      <RecordDetailModal selectedDate={formattedDateStr} />,
    );
  };

  return (
    <Card>
      <SkinCalendarHeader
        year={year}
        month={month}
        isMinMonth={isMinMonth}
        isMaxMonth={isMaxMonth}
        onPrevMonth={handlePrevMonth}
        onNextMonth={handleNextMonth}
      />

      <SkinCalendarGrid
        weeks={grid}
        selectedDay={selectedDay}
        today={today}
        isCurrentMonthYear={isCurrentMonthYear}
        isFutureMonth={isFutureMonth}
        monthLoading={isLoading}
        recordMap={recordMap}
        onDayClick={handleDayClick}
      />

      {isError ? (
        <SkinCalendarErrorBar onRetry={refetch} isRetrying={isLoading} />
      ) : recordMap.size > 0 ? (
        <SkinCalendarLegend />
      ) : (
        <SkinCalendarEmptyBar />
      )}
    </Card>
  );
};
