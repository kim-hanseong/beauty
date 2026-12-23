"use client";
import { signInWithKakao } from "@/entities/login/api/kakao";
import { useSavedSkinRecordsQuery } from "@/shared/query/useHelperQuery";
import { DateState } from "@/shared/type/date";
import { DailyLogForm } from "@/widgets/daily-logform/ui/DailyLogForm";
// import { Ai } from "@/widgets/saverecord/ui/SaveRecord";
import { SkinCalendarWidget } from "@/widgets/skin-calendar/ui/SkinCalendarWidget";
import { SkinGraphWidget } from "@/widgets/skin-graph/ui/SkinGraphWidget";
import { WeatherStatusCard } from "@/widgets/weather-status/ui/WeatherStatusCard";
import { useState } from "react";

export default function WeatherPage() {
  const [dateState, setDateState] = useState<DateState>(() => {
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      selectedDay: now.getDate(),
    };
  });
  const now = new Date();
  const todayFormatted = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  const toggleDarkMode = () => {
    const htmlElement = document.documentElement;
    const currentTheme = htmlElement.getAttribute("data-theme");

    if (currentTheme === "dark") {
      htmlElement.removeAttribute("data-theme"); // 또는 "light"로 설정
      localStorage.setItem("theme", "light");
    } else {
      htmlElement.setAttribute("data-theme", "dark");
      localStorage.setItem("theme", "dark");
    }
  };

  const { data: savedRecords } = useSavedSkinRecordsQuery();

  return (
    <main className="p-6 max-w-[430px] mx-auto space-y-4 border">
      <button onClick={toggleDarkMode}>다크모드</button>
      <button onClick={signInWithKakao}>로그인</button>
      {/* <AiEvaluationCard /> */}
      <WeatherStatusCard />
      <SkinCalendarWidget
        year={dateState.year}
        month={dateState.month}
        selectedDay={dateState.selectedDay}
        onMonthChange={(year, month) => {
          setDateState((prev) => {
            const daysInMonth = new Date(year, month, 0).getDate();
            return {
              ...prev,
              year,
              month,
              selectedDay: Math.min(prev.selectedDay, daysInMonth),
            };
          });
        }}
        onDaySelect={(day) => {
          setDateState((prev) => ({
            ...prev,
            selectedDay: day,
          }));
        }}
      />
      <SkinGraphWidget
        year={dateState.year}
        month={dateState.month}
        selectedDay={dateState.selectedDay}
        onDateChange={(date) => {
          setDateState((prev) => ({
            ...prev,
            year: date.year,
            month: date.month,
            selectedDay: date.day,
          }));
        }}
      />
      <DailyLogForm selectedDate={todayFormatted} savedRecords={savedRecords} />
    </main>
  );
}
