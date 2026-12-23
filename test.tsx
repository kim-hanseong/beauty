"use client";
import { useModalStack } from "@/app/provider/modal-context";
import {
  getPorfile,
  getSkinMonthRecords,
  getSkinRoutine,
  getSkinWeeklyRecords,
} from "@/entities/skin-record/api/skinRecord";
import { SkinRecordData } from "@/entities/skin-record/model";
import { useSkinDate } from "@/entities/skin-record/model/useSkinDate";
import { parseWeatherForecast } from "@/features/fetch-weather/lib/weather-parser";
import { getWeeklyDates } from "@/shared/lib/dateUtils";
import { queryKeys } from "@/shared/lib/querykeys";
import { DailyLogForm } from "@/widgets/daily-logform/ui/DailyLogForm";
import { DraftErrorModal } from "@/widgets/daily-logform/ui/DraftErrorModal";
import { useSkinMonthMood } from "@/widgets/skin-calendar/model/useSkineMonthMode";
import { useSkinCalendar } from "@/widgets/skin-calendar/model/useSkinRecords";
import { SkinCalendarWidget } from "@/widgets/skin-calendar/ui/SkinCalendarWidget";
import { SkinCalendarWidgetSkeleton } from "@/widgets/skin-calendar/ui/SkinCalendarWidgetSkeleton";
import { SkinGraphWidget } from "@/widgets/skin-graph/ui/SkinGraphWidget";
import { useWeatherQuery } from "@/widgets/weather-status/model/useWeatherQuery";
import { WeatherStatusCard } from "@/widgets/weather-status/ui/WeatherStatusCard";
import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";

export default function WeatherPage() {

  const { weatherData, isWeatherLoading, weatherError } = useWeatherQuery();

  const {
    isMounted,
    year,
    month,
    selectedDay,
    setSelectedDay,
    formattedDate,
    todayFormatted,
    handlePrevMonth,
    handleNextMonth,
  } = useSkinDate();

  const {
    data: skingraph,
    isLoading: skingraphLoading,
    isError: skingraphError,
  } = useQuery({
        queryKey: queryKeys.skin.weekly(year, month,selectedDay),
    queryFn: async () => {
      return await getSkinWeeklyRecords(year, month, selectedDay);
    },
    enabled: Boolean(year && month && selectedDay),
  });

  // const { data: user } = useQuery({
  //   // 💡 queryKey에 날짜 상태를 포함시켜야 selectedDay가 바뀔 때 쿼리가 다시 실행됩니다.
  //   queryKey: ["d"],
  //   queryFn: async () => {
  //     return await getPorfile();
  //   },
  //   enabled: Boolean(year && month && selectedDay),
  // });
  const [analysisResult, setAnalysisResult] = useState("");

  const {
    data: skinData,
    isLoading: skinLoading,
    isError: skinDataError,
    error: skinError,
  } = useQuery({
    queryKey: queryKeys.skin.daily(formattedDate),
    queryFn: async () => {
      return await getSkinRoutine(formattedDate);
    },
    enabled: isMounted && Boolean(year && month)
  });

  const test = parseWeatherForecast(weatherData.weatherData);

  const EMPTY_RECORD: SkinRecordData = {
    routineAm: [],
    routinePm: [],
    sleepHours: 0,
    stressScore: 0,
    breakfast: "",
    lunch: "",
    dinnser: "",
    snack: "",
    photos: [],
    note: "",
    condition: 0,
    // 기타 필요한 빈 값들...
  };

  const handleWeeklyAiAnalysis = async () => {
    if (!Array.isArray(skingraph) || skingraph.length === 0) {
      alert("분석할 주간 기록이 없습니다.");
      return;
    }

    try {
      // 💡 배열 전체를 넘김
      const payload = {
        weeklyRecords: skingraph,
        persona: { name: "독설가 피부 장인", roleTag: "깐깐한 마스터" },
      };

      const response = await fetch("/api/gemini/skin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      // 응답 텍스트를 먼저 확보해 둠
      const responseText = await response.text();

      let result;
      try {
        result = JSON.parse(responseText);
      } catch (e) {
        // JSON 파싱 실패 시 (HTML 에러 페이지 등)
        console.error("서버가 HTML 에러를 반환함:\n", responseText);
        throw new Error(
          `서버 오류 발생 (상태 코드: ${response.status}). 터미널 로그를 확인하세요.`,
        );
      }

      if (!response.ok) {
        throw new Error(
          result?.error || `서버 오류 발생 (상태 코드: ${response.status})`,
        );
      }

      setAnalysisResult(result.data);
    } catch (error: any) {
      console.error("AI 분석 요청 에러:", error.message);
      alert(error.message);
    }
  };

  // if (monthLoading && !monthData) {
  //   return <SkinCalendarWidgetSkeleton />;
  // }

  return (
    <main className="p-6 max-w-xl mx-auto space-y-4 border-1">
      <button
        onClick={handleWeeklyAiAnalysis}
        style={{
          padding: "10px 20px",
          background: "#0070f3",
          color: "#fff",
          border: "none",
          borderRadius: "5px",
          cursor: "pointer",
        }}
      >
        {"✨ AI 피부 분석 및 팩폭 리포트 받기"}
      </button>
      <div>
        {/* 분석 결과 렌더링 영역 */}
        {analysisResult && (
          <div
            style={{
              marginTop: "20px",
              padding: "20px",
              border: "1px solid #ddd",
              borderRadius: "8px",
              background: "#fafafa",
            }}
          >
            <h3>🔍 AI 피부 분석 리포트</h3>
            <p>
              <strong>추정 프로필:</strong> {analysisResult.estimatedGender} /{" "}
              {analysisResult.estimatedAgeGroup} /{" "}
              {analysisResult.estimatedSkinType}
            </p>
            <p>{analysisResult.profileEstimation}</p>

            <hr style={{ margin: "10px 0" }} />

            <h4>💡 인과관계 분석</h4>
            <p>{analysisResult.causalAnalysis}</p>

            <h4>🥗 추천 식단 & 라이프스타일</h4>
            <p>{analysisResult.dietRecommendation}</p>

            <h4>🧴 추천 화장품 솔루션</h4>
            <p>{analysisResult.cosmeticRecommendation}</p>
          </div>
        )}
      </div>
      {/* 지역 이름 표시 */}
      <WeatherStatusCard
        location={weatherData.regionName}
        humidity={test[0].REH}
        uvIndex={4}
        fineDust="보통"
      />
      {/* 스킨 캘린더 위젯 */}
      {/* <SkinCalendarWidget
        year={year}
        month={month}
        selectedDay={selectedDay}
        onSelectDay={setSelectedDay}
        moodSet={moodSet}
        onPrevMonth={handlePrevMonth}
        onNextMonth={handleNextMonth}
      /> */}

      <SkinGraphWidget
        data={skingraph}
        year={year}
        month={month}
        selectedDay={selectedDay}
      />
      <button
        onClick={() => {
          console.log(user);
        }}
      >
        gd2
      </button>
      {skinDataError && !isFresh ? (
        <DraftErrorModal
          isRetrying={skinLoading}
          onRetry={async () => {
            await refetch(); // 다시 시도: 서버에 데이터를 다시 요청
          }}
          onStartFresh={() => {
            // 💡 3. 핵심: 새로 작성 모드를 true로 켜서 에러 화면을 탈출하고 빈 폼을 띄움
            setIsFresh(true);
          }}
        />
      ) : (
        /* 4. 정상 데이터가 있거나, '새로 작성하기'를 눌렀을 때 */
        <DailyLogForm
          key={formattedDate}
          selectedDate={todayFormatted}
          // 💡 isFresh가 true면 빈 데이터(EMPTY_RECORD), 아니면 서버 데이터 전달
          data={isFresh ? EMPTY_RECORD : (skinData ?? null)}
          loading={skinLoading}
        />
      )}
    </main>
  );
}
{skinDataError && !isFresh ? (
        <DraftErrorModal
          isRetrying={skinLoading}
          onRetry={async () => {
            await refetch(); // 다시 시도: 서버에 데이터를 다시 요청
          }}
          onStartFresh={() => {
            // 💡 3. 핵심: 새로 작성 모드를 true로 켜서 에러 화면을 탈출하고 빈 폼을 띄움
            setIsFresh(true);
          }}
        />
      ) : (
        /* 4. 정상 데이터가 있거나, '새로 작성하기'를 눌렀을 때 */
        <DailyLogForm
          key={formattedDate}
          selectedDate={todayFormatted}
          // 💡 isFresh가 true면 빈 데이터(EMPTY_RECORD), 아니면 서버 데이터 전달
          data={isFresh ? EMPTY_RECORD : (skinData ?? null)}
          loading={skinLoading}
        />
      )}

            <button
        onClick={handleWeeklyAiAnalysis}
        style={{
          padding: "10px 20px",
          background: "#0070f3",
          color: "#fff",
          border: "none",
          borderRadius: "5px",
          cursor: "pointer",
        }}
      >
        {"✨ AI 피부 분석 및 팩폭 리포트 받기"}
      </button>
      <div>
        {/* 분석 결과 렌더링 영역 */}
        {analysisResult && (
          <div
            style={{
              marginTop: "20px",
              padding: "20px",
              border: "1px solid #ddd",
              borderRadius: "8px",
              background: "#fafafa",
            }}
          >
            <h3>🔍 AI 피부 분석 리포트</h3>
            <p>
              <strong>추정 프로필:</strong> {analysisResult.estimatedGender} /{" "}
              {analysisResult.estimatedAgeGroup} /{" "}
              {analysisResult.estimatedSkinType}
            </p>
            <p>{analysisResult.profileEstimation}</p>

            <hr style={{ margin: "10px 0" }} />

            <h4>💡 인과관계 분석</h4>
            <p>{analysisResult.causalAnalysis}</p>

            <h4>🥗 추천 식단 & 라이프스타일</h4>
            <p>{analysisResult.dietRecommendation}</p>

            <h4>🧴 추천 화장품 솔루션</h4>
            <p>{analysisResult.cosmeticRecommendation}</p>
          </div>
        )}
      </div>




"use client";
import { useModalStack } from "@/app/provider/modal-context";
import {
  getPorfile,
  getSkinMonthRecords,
  getSkinRoutine,
  getSkinWeeklyRecords,
} from "@/entities/skin-record/api/skinRecord";
import { SkinRecordData } from "@/entities/skin-record/model";
import { useSkinDate } from "@/entities/skin-record/model/useSkinDate";
import { parseWeatherForecast } from "@/features/fetch-weather/lib/weather-parser";
import { getWeeklyDates } from "@/shared/lib/dateUtils";
import { queryKeys } from "@/shared/lib/querykeys";
import { useSkinAiAnalysis } from "@/widgets/ai-analysis/model/useSkinAiAnalysis";
import { DailyLogForm } from "@/widgets/daily-logform/ui/DailyLogForm";
import { DraftErrorModal } from "@/widgets/daily-logform/ui/DraftErrorModal";
import { useSkinMonthMood } from "@/widgets/skin-calendar/model/useSkineMonthMode";
import { useSkinCalendar } from "@/widgets/skin-calendar/model/useSkinRecords";
import { SkinCalendarWidget } from "@/widgets/skin-calendar/ui/SkinCalendarWidget";
import { SkinCalendarWidgetSkeleton } from "@/widgets/skin-calendar/ui/SkinCalendarWidgetSkeleton";
import { SkinGraphWidget } from "@/widgets/skin-graph/ui/SkinGraphWidget";
import { useWeatherQuery } from "@/widgets/weather-status/model/useWeatherQuery";
import { WeatherStatusCard } from "@/widgets/weather-status/ui/WeatherStatusCard";
import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";

export default function WeatherPage() {
  const { weatherData, isWeatherLoading, weatherError } = useWeatherQuery();

  const {
    isMounted,
    year,
    month,
    selectedDay,
    setSelectedDay,
    formattedDate,
    todayFormatted,
    handlePrevMonth,
    handleNextMonth,
  } = useSkinDate();

  const {
    data: skingraph,
    isLoading: skingraphLoading,
    isError: skingraphError,
  } = useQuery({
    queryKey: queryKeys.skin.weekly(year, month, selectedDay),
    queryFn: async () => {
      return await getSkinWeeklyRecords(year, month, selectedDay);
    },
    enabled: Boolean(year && month && selectedDay),
  });

  const {
    data: skinData,
    isLoading: skinLoading,
    isError: skinDataError,
    error: skinError,
    // refetch,
  } = useQuery({
    queryKey: queryKeys.skin.daily(formattedDate),
    queryFn: async () => {
      return await getSkinRoutine(formattedDate);
    },
    enabled: isMounted && Boolean(year && month),
  });

  const { moodSet, isMonthLoading } = useSkinMonthMood({ year, month });
  const { analysisResult, isAnalyzing, requestWeeklyAnalysis } =
    useSkinAiAnalysis(skingraph);
  const test = parseWeatherForecast(weatherData.weatherData);

  const EMPTY_RECORD: SkinRecordData = {
    routineAm: [],
    routinePm: [],
    sleepHours: 0,
    stressScore: 0,
    breakfast: "",
    lunch: "",
    dinnser: "",
    snack: "",
    photos: [],
    note: "",
    condition: 0,
    // 기타 필요한 빈 값들...
  };

  return (
    <main className="p-6 max-w-xl mx-auto space-y-4 border-1">
      {/* 지역 이름 표시 */}
      {/* <WeatherStatusCard
        location={weatherData.regionName}
        humidity={test[0].REH}
        uvIndex={4}
        fineDust="보통"
      /> */}
      {/* 스킨 캘린더 위젯 */}

      <SkinCalendarWidget
        year={year}
        month={month}
        selectedDay={selectedDay}
        onSelectDay={setSelectedDay}
        moodSet={moodSet}
        onPrevMonth={handlePrevMonth}
        onNextMonth={handleNextMonth}
      />

      <SkinGraphWidget
        data={skingraph}
        year={year}
        month={month}
        selectedDay={selectedDay}
      />
    </main>
  );
}


import { RecordDetailModal } from "../ui/RecordDetailModal";
import { useMemo, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { getSkinMonthRecords } from "@/entities/skin-record/api/skinRecord";
import { useModalStack } from "@/app/provider/modal-context";

interface UseSkinCalendarParams {
  year: number;
  month: number;
  selectedDay: number;
  onSelectDay: (day: number) => void;
}

export function useSkinCalendar({
  year,
  month,
  selectedDay,
  onSelectDay,
}: UseSkinCalendarParams) {
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1;
  const today = currentDate.getDate();

  // 날짜 및 월 제한 계산
  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDayIndex = new Date(year, month - 1, 1).getDay(); // 월 보정 (-1)

  const isCurrentMonthYear = currentYear === year && currentMonth === month;
  const isFutureMonth =
    year > currentYear || (year === currentYear && month > currentMonth);
  const isMaxMonth =
    year > currentYear || (year === currentYear && month >= currentMonth);
  const isMinMonth = year < currentYear || (year === currentYear && month <= 8);

  // 1. 월별 피부 기록 데이터 페칭 (React Query)
  const {
    data: monthData,
    isLoading: monthLoading,
    isError: monthDataError,
    refetch,
  } = useQuery({
    queryKey: ["skin-month-records", year, month],
    queryFn: () => getSkinMonthRecords(year, month),
    placeholderData: (previousData) => previousData,
    refetchOnWindowFocus: false,
  });

  // 2. 서버 배열 데이터를 맵(Map) 구조로 최적화 변환
  const recordMap = useMemo(() => {
    const map = new Map<number, number>();
    if (Array.isArray(monthData)) {
      monthData.forEach((item) => {
        // item.date 형식 예시: '2026-11-06'
        const parts = item.date.split("-");
        if (parts.length === 3) {
          const itemYear = parseInt(parts[0], 10);
          const itemMonth = parseInt(parts[1], 10);
          const itemDay = parseInt(parts[2], 10);

          if (itemYear === year && itemMonth === month) {
            map.set(itemDay, item.condition);
          }
        }
      });
    }
    return map;
  }, [monthData, year, month]);

  // 3. 캘린더 주(Week) 단위 그리드 셀 데이터 생성
  const weeks = useMemo(() => {
    const totalCells = firstDayIndex + daysInMonth;
    const calculatedWeeks: (number | null)[][] = [];
    let currentWeek: (number | null)[] = [];

    for (let i = 0; i < totalCells; i++) {
      if (i < firstDayIndex) {
        currentWeek.push(null);
      } else {
        currentWeek.push(i - firstDayIndex + 1); // 오타 수정 반영
      }

      if (currentWeek.length === 7 || i === totalCells - 1) {
        while (currentWeek.length < 7) {
          currentWeek.push(null);
        }
        calculatedWeeks.push(currentWeek);
        currentWeek = [];
      }
    }
    return calculatedWeeks;
  }, [firstDayIndex, daysInMonth]);

  // 4. 모달 핸들러 및 날짜 클릭 로직
  const { openModal } = useModalStack();

  const handleOpenReviewModal = useCallback(
    (dateStr: string) => {
      openModal("record-detail", <RecordDetailModal selectedDate={dateStr} />);
    },
    [openModal],
  );

  const handleDayClick = (d: number) => {
    const monthStr = String(month).padStart(2, "0");
    const dayStr = String(d).padStart(2, "0");
    const formattedDateStr = `${year}-${monthStr}-${dayStr}`;

    onSelectDay(d);
    handleOpenReviewModal(formattedDateStr);
  };

  // 피부 상태 점수에 따른 스타일 클래스 매핑 함수
  const getConditionTag = (condition: number) => {
    if (condition >= 4) return "good";
    if (condition === 3) return "ok2";
    return "bad";
  };

  return {
    weeks,
    monthLoading,
    monthDataError,
    monthData,
    recordMap,
    isCurrentMonthYear,
    isFutureMonth,
    isMaxMonth,
    isMinMonth,
    today,
    handleDayClick,
    getConditionTag,
    refetch,
  };
}








"use client";

import React, { useEffect, useState } from "react";
import styles from "./DailyLogForm.module.css";
import { MealLogCard } from "./MealLogCard";
import { NoteAndTagCard } from "./NoteAndTagCard";
import { SleepCard } from "./SleepCard";
import { StressBar } from "./StressCard";
import { RoutineCheckCard } from "./RoutineCheckCard";
import { PhotoUploadCard } from "./PhotoUploadCard";
import { AiAnalysisWidget } from "@/widgets/ai-analysis/ui/AiAnalysisWidget";
import { kakaoLogin } from "@/app/lib/supabase/login";
import { ScoreGaugeCard } from "./ScoreGaugeCard";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getSkinRoutine,
  saveSkinRecord,
} from "@/entities/skin-record/api/skinRecord";
import { SkinRecordData } from "@/entities/skin-record/model";
import { DraftErrorModal } from "./DraftErrorModal";
import { useModalStack } from "@/app/provider/modal-context";
import { PhotoUploadSkeleton } from "./PhotoUploadSkeleton";
import { RoutineSkeleton } from "./RoutineSkeleton";
import { MealSkeletonCard } from "./MealLogSkeleton";
import { SleepSkeletonCard } from "./SleepSkeleton";
import { StressSkeletonCard } from "./StressSkeletonCard";
import { NoteAndTagSkeleton } from "./NoteAndTagSkeleton";
import { ScoreGaugeSkeleton } from "./ScoreGaugeSkeleton";
import { toast } from "sonner";
import { supabase } from "@/app/lib/supabase/client";
import { Controller, useForm } from "react-hook-form";
import { queryKeys } from "@/shared/lib/querykeys";
import { getInitialSkinValues } from "../model/getInitalSkinValues";
import { STORAGE_KEYS } from "@/shared/lib/storageKeys";
import { useSkinFormDraft } from "../model/useSkinFormDraft";

export const DailyLogForm = ({
  selectedDate,
}: {
  selectedDate: string;
  loading: boolean;
}) => {
  const {
    data: skinData,
    isLoading: skinLoading,
    isError: skinDataError,
    error: skinError,
    refetch,
  } = useQuery({
    queryKey: queryKeys.skin.record(),
    queryFn: async () => {
      return await getSkinRoutine(selectedDate);
    },
  });

  // 임시저장 action
  const methods = useForm<SkinRecordData>({
    defaultValues: getInitialSkinValues(skinData),
  });
  useSkinFormDraft({
    methods,
    skinData,
    storageKey: STORAGE_KEYS.STORAGE_DRAFT_KEY,
  });
  const { control, handleSubmit } = methods;

  const queryClient = useQueryClient();
  const [sleep, setSleep] = useState<number>(skinData?.sleepHours ?? 0);
  const [stress, setStress] = useState<number>(skinData?.stressScore ?? 0);
  const [doneMessage, setDoneMessage] = useState<string>("");

  const [currentTab, setCurrentTab] = useState<"am" | "pm">("am");

  const [checkedSteps, setCheckedSteps] = useState<{
    am: string[];
    pm: string[];
  }>({
    am: Array.isArray(skinData?.routineAm) ? skinData.routineAm : [],
    pm: Array.isArray(skinData?.routinePm) ? skinData.routinePm : [],
  });
  // 점수

  const [score, setScore] = useState<number>(skinData?.condition || 0);

  // 세안 루트 토글 핸들러 (선택 순서 유지)

  // 저장 버튼 핸들러
  const handleSave = () => {
    saveMutation.mutate();
  };

  const handleStepToggle = (tab: "am" | "pm", stepName: string) => {
    const currentList = checkedSteps[tab];

    if (currentList.includes(stepName)) {
      setCheckedSteps({
        ...checkedSteps,
        [tab]: currentList.filter((item) => item !== stepName),
      });
    } else {
      setCheckedSteps({
        ...checkedSteps,
        [tab]: [...currentList, stepName],
      });
    }
  };
  // 식단
  const [meals, setMeals] = useState(() => {
    return {
      m1: skinData?.breakfast,
      m2: skinData?.lunch,
      m3: skinData?.dinnser,
      m4: skinData?.snack,
    };
  });

  const [photos, setPhotos] = useState<string[]>(skinData?.photos || []);

  // 2. data?.photos가 변경될 때마다 state를 동기화
  // 2. 사진 업로드 핸들러 (압축 + 기존 사진에 누적 추가 + 최대 3장 제한)
  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const filesArray = Array.from(e.target.files);

    try {
      const compressedPromises = filesArray.map((file) => compressImage(file));
      const newPreviews = await Promise.all(compressedPromises);

      setPhotos((prev) => {
        const combined = [...prev, ...newPreviews];
        return combined.slice(0, 3); // 최대 3장까지만 유지
      });
    } catch (error) {
      console.error("이미지 압축 중 오류 발생:", error);
    }

    e.target.value = ""; // 동일한 파일 재선택 가능하도록 초기화
  };

  const compressImage = (
    file: File,
    maxWidth = 1200,
    maxHeight = 1200,
    quality = 0.8,
  ): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > maxWidth) {
              height = Math.round((height *= maxWidth / width));
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width = Math.round((width *= maxHeight / height));
              height = maxHeight;
            }
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Canvas context를 가져올 수 없습니다."));
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);
          const compressedDataUrl = canvas.toDataURL("image/jpeg", quality);
          resolve(compressedDataUrl);
        };
        img.onerror = (error) => reject(error);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  // 특이사항
  const [selectedTags, setSelectedTags] = useState<string[]>(
    skinData?.note ? skinData.note : [],
  );
  const [note, setNote] = useState<string>("");

  const cleanUpArray = (arr: string[]): string[] => {
    if (!Array.isArray(arr)) return [];
    return arr
      .map((item) =>
        String(item)
          .replace(/\\/g, "") // 백슬래시 제거
          .replace(/^["']+|["']+$/g, "") // 양 끝의 쌍따옴표/홑따옴표 제거
          .trim(),
      )
      .filter(Boolean); // 빈 값 제거
  };

  // DataURL을 안전하게 Blob으로 변환하는 헬퍼 함수
  const dataURLtoBlob = (dataURL: string): Blob => {
    // 1. 입력값이 비어있거나 올바른 DataURL 형식이 아닐 경우 방어
    if (!dataURL || !dataURL.startsWith("data:") || !dataURL.includes(",")) {
      throw new Error("유효하지 않은 DataURL 형식입니다.");
    }

    const arr = dataURL.split(",");

    // 2. 정규식 매칭 결과가 null일 경우를 대비해 옵셔널 체이닝 및 기본값(Fallback) 처리
    const match = arr[0].match(/:(.*?);/);
    const mime = match ? match[1] : "image/jpeg"; // 매칭 실패 시 기본 벤더 타입 지정

    const bstr = atob(arr[1] || "");
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }

    return new Blob([u8arr], { type: mime });
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();
      // 2. 저장 버튼을 누르는 순간, Base64 이미지만 Supabase Storage에 업로드 후 Public URL로 변환
      const processedPhotos = await Promise.all(
        photos.map(async (photo) => {
          // 이미 업로드되어 'https://...' 형태의 URL인 경우는 그대로 통과
          if (!photo.startsWith("data:")) {
            return photo;
          }

          // Base64 데이터를 Blob으로 변환
          const blob = dataURLtoBlob(photo);
          const fileName = `skin_${Date.now()}_${Math.random().toString(36).substring(2, 9)}.jpg`;
          const filePath = `${user.id}/${fileName}`;

          // Supabase Storage에 업로드
          const { error: uploadError } = await supabase.storage
            .from("skin-images") // Supabase 대시보드에서 생성한 버킷 이름
            .upload(filePath, blob, {
              contentType: "image/jpeg",
              upsert: false,
            });

          if (uploadError) {
            throw new Error(`이미지 업로드 실패: ${uploadError.message}`);
          }

          // 업로드된 파일의 Public URL 가져오기
          const { data: publicUrlData } = supabase.storage
            .from("skin-images")
            .getPublicUrl(filePath);

          return publicUrlData.publicUrl;
        }),
      );

      // 3. 변환된 URL 배열을 담아 최종 payload 구성
      const payload = {
        date: selectedDate,
        sleepHours: sleep ? Number(sleep) : 0,
        stressScore: stress,
        routineAm: cleanUpArray(checkedSteps.am),
        routinePm: cleanUpArray(checkedSteps.pm),
        breakfast: meals.m1,
        lunch: meals.m2,
        dinner: meals.m3,
        snack: meals.m4,
        photos: processedPhotos, // 👈 Base64 대신 Storage Public URL 배열 전달
        note: cleanUpArray(selectedTags),
        condition: score,
        noteinfo: note,
        created_at: skinData?.created_at,
      };

      const result = await saveSkinRecord(payload);

      if (!result.success) {
        throw new Error(result.error || "저장에 실패했습니다.");
      }

      return result;
    },
    onSuccess: () => {
      toast.success("오늘의 피부 기록이 저장되었습니다! ✨");
      queryClient.invalidateQueries({ queryKey: ["skin-record"] });
    },
    onError: (err: unknown) => {
      toast.error("저장에 실패했습니다. 다시 시도해 주세요.");
      console.error("저장 실패 상세 에러:", err);
    },
  });

  // ... 이하 렌더링 코드 ...

  // if (loading) {
  //   return (
  //     <div className="space-y-3">
  //       <SleepSkeletonCard />
  //       <StressSkeletonCard />
  //       <RoutineSkeleton />
  //       <MealSkeletonCard />
  //       <PhotoUploadSkeleton />
  //       <NoteAndTagSkeleton />
  //       <ScoreGaugeSkeleton />
  //     </div>
  //   );
  // }
  return (
    <main className={styles.app}>
      <form className={styles.app}>
        <header className={styles.header}>
          <small>{selectedDate}</small>
          <h1 className={styles.title}>오늘의 기록</h1>
        </header>

        {/* 수면 시간 카드 */}
        <Controller
          name="sleep"
          control={control}
          render={({ field }) => (
            <SleepCard sleep={field.value} onSleepChange={field.onChange} />
          )}
        />
        {/* <StressCard stress={stress} onStressChange={setStress} /> */}
        <Controller
          name="stress"
          control={control}
          render={({ field }) => (
            <StressBar value={field.value} onChange={field.onChange} />
          )}
        />
        {/* <StressBar value={stress} onChange={setStress} /> */}

        <RoutineCheckCard
          currentTab={currentTab}
          onTabChange={setCurrentTab}
          checkedSteps={checkedSteps}
          onStepToggle={handleStepToggle}
          onEditRoute={() => alert("루트 편집 페이지로 이동")}
          onCreateRoute={() => alert("루트 만들기 페이지로 이동")}
        />

          {/* <Controller
            name="meals"
            control={control}
            render={({ field }) => (
              <MealLogCard meals={field.value} setMeals={field.onChange} />
            )}
          /> */}
        <Controller
          name="photos"
          control={control}
          render={({ field }) => {
            const handlePhotoChange = async (
              e: React.ChangeEvent<HTMLInputElement>,
            ) => {
              if (!e.target.files) return;
              const filesArray = Array.from(e.target.files);
              try {
                const compressedPromises = filesArray.map((file) =>
                  compressImage(file),
                );
                const newPreviews = await Promise.all(compressedPromises);
                const combined = [...field.value, ...newPreviews];
                field.onChange(combined.slice(0, 3)); // 최대 3장
              } catch (error) {
                console.error("이미지 압축 중 오류:", error);
              }
              e.target.value = "";
            };

            const handlePhotoRemove = (indexToRemove: number) => {
              field.onChange(
                field.value.filter((_, idx) => idx !== indexToRemove),
              );
            };

            return (
              <PhotoUploadCard
                photos={field.value}
                onPhotoChange={handlePhotoChange}
                onPhotoRemove={handlePhotoRemove}
              />
            );
          }}
        />
        {/* 특이사항 카드 */}
        <Controller
          name="note"
          control={control}
          render={({ field: noteField }) => (
            <Controller
              name="selectedTags"
              control={control}
              render={({ field: tagField }) => (
                <NoteAndTagCard
                  selectedTags={tagField.value}
                  onTagToggle={(tag) => {
                    if (tagField.value.includes(tag)) {
                      tagField.onChange(
                        tagField.value.filter((t: string) => t !== tag),
                      );
                    } else {
                      tagField.onChange([...tagField.value, tag]);
                    }
                  }}
                  note={noteField.value}
                  onNoteChange={noteField.onChange}
                />
              )}
            />
          )}
        />

        {/* 점수 게이지 카드 */}
        <Controller
          name="score"
          control={control}
          render={({ field }) => (
            <ScoreGaugeCard value={field.value} onChange={field.onChange} />
          )}
        />

        <button
          type="button"
          className={styles.saveButton}
          onClick={handleSave}
          disabled={saveMutation.isPending}
        >
          {saveMutation.isPending ? "저장 중..." : "오늘의 기록 저장하기"}
        </button>
        <div className={styles.done} role="status">
          {doneMessage}
        </div>
        <AiAnalysisWidget />
      </form>
    </main>
  );
};



<button
        // onClick={handleWeeklyAiAnalysis}
        style={{
          padding: "10px 20px",
          background: "#0070f3",
          color: "#fff",
          border: "none",
          borderRadius: "5px",
          cursor: "pointer",
        }}
      >
        {"✨ AI 피부 분석 및 팩폭 리포트 받기"}
      </button>
      <div>
        {/* 분석 결과 렌더링 영역 */}
        {analysisResult && (
          <div
            style={{
              marginTop: "20px",
              padding: "20px",
              border: "1px solid #ddd",
              borderRadius: "8px",
              background: "#fafafa",
            }}
          >
            <h3>🔍 AI 피부 분석 리포트</h3>
            <p>
              <strong>추정 프로필:</strong> {analysisResult.estimatedGender} /{" "}
              {analysisResult.estimatedAgeGroup} /{" "}
              {analysisResult.estimatedSkinType}
            </p>
            <p>{analysisResult.profileEstimation}</p>

            <hr style={{ margin: "10px 0" }} />

            <h4>💡 인과관계 분석</h4>
            <p>{analysisResult.causalAnalysis}</p>

            <h4>🥗 추천 식단 & 라이프스타일</h4>
            <p>{analysisResult.dietRecommendation}</p>

            <h4>🧴 추천 화장품 솔루션</h4>
            <p>{analysisResult.cosmeticRecommendation}</p>
          </div>
        )}
      </div>

        // const handleWeeklyAiAnalysis = async () => {
  //   if (!Array.isArray(skingraph) || skingraph.length === 0) {
  //     alert("분석할 주간 기록이 없습니다.");
  //     return;
  //   }

  //   try {
  //     // 💡 배열 전체를 넘김
  //     const payload = {
  //       weeklyRecords: skingraph,
  //       persona: { name: "독설가 피부 장인", roleTag: "깐깐한 마스터" },
  //     };

  //     const response = await fetch("/api/gemini/skin", {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify(payload),
  //     });

  //     // 응답 텍스트를 먼저 확보해 둠
  //     const responseText = await response.text();

  //     let result;
  //     try {
  //       result = JSON.parse(responseText);
  //     } catch (e) {
  //       // JSON 파싱 실패 시 (HTML 에러 페이지 등)
  //       console.error("서버가 HTML 에러를 반환함:\n", responseText);
  //       throw new Error(
  //         `서버 오류 발생 (상태 코드: ${response.status}). 터미널 로그를 확인하세요.`,
  //       );
  //     }

  //     if (!response.ok) {
  //       throw new Error(
  //         result?.error || `서버 오류 발생 (상태 코드: ${response.status})`,
  //       );
  //     }

  //     setAnalysisResult(result.data);
  //   } catch (error: any) {
  //     console.error("AI 분석 요청 에러:", error.message);
  //     alert(error.message);


  import React from "react";
import styles from "./SkinCalendarWidet.module.css";

interface SkinCalendarGridProps {
  weeks: (number | null)[][];
  selectedDay: number;
  today: number;
  isCurrentMonthYear: boolean;
  isFutureMonth: boolean;
  monthLoading: boolean; // prop은 유지하되 내부 애니메이션 로직은 제거
  recordMap: Map<number, number>;
  onDayClick: (day: number) => void;
}

export const SkinCalendarGrid: React.FC<SkinCalendarGridProps> = ({
  weeks,
  selectedDay,
  today,
  isCurrentMonthYear,
  isFutureMonth,
  monthLoading,
  recordMap,
  onDayClick,
}) => {
  const getConditionTag = (condition: number) => {
    if (condition >= 4) return "good";
    if (condition === 3) return "ok2";
    return "bad";
  };

  return (
    <>
      {/* 요일 헤더 */}
      <div className={styles.dowHeader}>
        {"일월화수목금토".split("").map((dow) => (
          <div key={dow} className={styles.dow}>
            {dow}
          </div>
        ))}
      </div>

      {/* 주 단위 그리드 */}
      <div className={styles.calContainer} aria-busy={monthLoading}>
        {weeks.map((week, weekIndex) => (
          <div key={`week-${weekIndex}`} className={styles.weekRow}>
            {week.map((d, dayIndex) => {
              if (d === null) {
                return (
                  <div
                    key={`empty-${weekIndex}-${dayIndex}`}
                    className={styles.emptyCell}
                  />
                );
              }

              const isFuture =
                isFutureMonth || (isCurrentMonthYear && d > today);
              const condition = recordMap.get(d);
              const tag =
                condition !== undefined ? getConditionTag(condition) : null;

              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => !isFuture && onDayClick(d)}
                  disabled={isFuture}
                  aria-pressed={!isFuture && d === selectedDay}
                  className={`
                    ${styles.calBtn}
                    ${d === today && isCurrentMonthYear ? styles.today : ""}
                    ${isFuture ? styles.fut : ""}
                    ${!isFuture && d === selectedDay ? styles.sel : ""}
                  `}
                >
                  {d}

                  {/* 로딩 중일 때 또는 상태 데이터가 있을 때 도트 표시 효과 */}
                  {!isFuture && monthLoading && (
                    <span className={`${styles.dot} ${styles.ld}`} />
                  )}
                  {!isFuture && !monthLoading && tag && (
                    <span className={`${styles.dot} ${styles[tag]}`} />
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </>
  );
};
import React from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
} from "recharts";
import { Card } from "@/shared/ui/Card";
import styles from "./SkinGraphWidget.module.css";
import { getWeeklyDates } from "@/shared/lib/dateUtils"; // 주간 날짜 추출 유틸 함수 경로에 맞게 수정
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/shared/lib/querykeys";
import { getSkinWeeklyRecords } from "@/entities/skin-record/api/skinRecord";
import { useSkinWeekly } from "../model/useSkinGraph";
import { SkinGraphHeader } from "./SkinGraphHeader";
import { SkinGraphBody } from "./SkinGraphBody";

interface SkinGraphWidgetProps {
  year: number;
  month: number;
  selectedDay: number;
}

export const SkinGraphWidget: React.FC<SkinGraphWidgetProps> = ({
  year,
  month,
  selectedDay,
}) => {
  const { skinGraph, isLoading, isError } = useSkinWeekly({
    year,
    month,
    selectedDay,
  });

  const weekDays = getWeeklyDates(year, month, selectedDay);
  const recordMap = new Map<string, number>();
  skinGraph?.forEach((item) => {
    const scoreValue =
      item.condition <= 5 ? item.condition * 20 : item.condition;
    recordMap.set(item.date, scoreValue);
  });
  const chartData = weekDays.map((w) => {
    const score = recordMap.get(w.formattedDate);
    return {
      day: w.day, // X축에 표시될 일자 (예: 8, 9, 10...)
      score: score !== undefined ? score : null, // 💡 기록이 없으면 null (선 끊김 또는 여백 처리)
    };
  });

  return (
    <Card>
      <SkinGraphHeader
        month={month}
        startDate={weekDays[0].day}
        endDate={weekDays[6].day}
      />
      <SkinGraphBody chartData={chartData} />
    </Card>
  );
};


import React, { useEffect, useRef, useState } from "react";
import styles from "./SkinCalendarWidet.module.css";

interface SkinCalendarGridProps {
  weeks: (number | null)[][];
  selectedDay: number;
  today: number;
  isCurrentMonthYear: boolean;
  isFutureMonth: boolean;
  monthLoading: boolean;
  recordMap: Map<number, number>;
  onDayClick: (day: number) => void;
}

type GridAnimMode = "pending" | "loading" | "wave" | "quick" | "idle";

export const SkinCalendarGrid: React.FC<SkinCalendarGridProps> = ({
  weeks,
  selectedDay,
  today,
  isCurrentMonthYear,
  isFutureMonth,
  monthLoading,
  recordMap,
  onDayClick,
}) => {
  const [animMode, setAnimMode] = useState<GridAnimMode>("idle");
  const loadingShownRef = useRef(false);

  // 200ms 이상 로딩이 지속될 때만 로딩 애니메이션 활성화
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    if (monthLoading) {
      loadingShownRef.current = false;

      timer = setTimeout(() => {
        loadingShownRef.current = true;
        setAnimMode("loading");
      }, 200);
    } else {
      // 로딩이 보였었다면 wave 효과, 너무 빨랐다면 quick 효과 적용[cite: 1]
      if (loadingShownRef.current) {
        setAnimMode("wave");
      } else {
        setAnimMode("quick");
      }
      loadingShownRef.current = false;
    }

    return () => clearTimeout(timer);
  }, [monthLoading]);

  const getConditionTag = (condition: number) => {
    if (condition >= 4) return "good";
    if (condition === 3) return "ok2";
    return "bad";
  };

  // 컨테이너 애니메이션 모드 클래스 매핑
  const containerModeClass =
    animMode === "loading"
      ? styles.mLoading
      : animMode === "wave"
        ? styles.mWave
        : animMode === "quick"
          ? styles.mQuick
          : "";

  return (
    <div className={styles.container}>
      {/* 요일 헤더 */}
      <div className={styles.dowHeader}>
        {"일월화수목금토".split("").map((dow) => (
          <div key={dow} className={styles.dow}>
            {dow}
          </div>
        ))}
      </div>

      {/* 주 단위 그리드 */}
      <div
        className={`${styles.calContainer} ${containerModeClass}`}
        aria-busy={animMode === "loading" || animMode === "pending"}
      >
        {weeks.map((week, weekIndex) => (
          <div key={`week-${weekIndex}`} className={styles.weekRow}>
            {week.map((d, dayIndex) => {
              if (d === null) {
                return (
                  <div
                    key={`empty-${weekIndex}-${dayIndex}`}
                    className={styles.emptyCell}
                  />
                );
              }

              const isFuture =
                isFutureMonth || (isCurrentMonthYear && d > today);
              const condition = recordMap.get(d);
              const tag =
                condition !== undefined ? getConditionTag(condition) : null;

              // 대각선(weekIndex + dayIndex) 순서로 딜레이 부여[cite: 1]
              const diagonalIndex = weekIndex + dayIndex;

              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => !isFuture && onDayClick(d)}
                  disabled={isFuture}
                  aria-pressed={!isFuture && d === selectedDay}
                  style={{ "--d": diagonalIndex } as React.CSSProperties}
                  className={`
                    ${styles.calBtn}
                    ${d === today && isCurrentMonthYear ? styles.today : ""}
                    ${isFuture ? styles.fut : ""}
                    ${!isFuture && d === selectedDay ? styles.sel : ""}
                    
                  `}
                >
                  {d}

                  {/* 하단 상태 도트 렌더링[cite: 1] */}
                  {!isFuture && animMode === "loading" && (
                    <span className={`${styles.dot} ${styles.ld}`} />
                  )}
                  {!isFuture &&
                    animMode !== "loading" &&
                    animMode !== "pending" &&
                    tag && <span className={`${styles.dot} ${styles[tag]}`} />}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};
import React, { useState } from "react";
import styles from "./SkinGraphWidget.module.css";

interface RecordData {
  s: number; // 점수 (score)
  sl: number; // 수면 (sleep)
  st: number; // 스트레스 (stress)
}

type MetricType = "score" | "sleep" | "stress";

const KEY_MAP: Record<MetricType, keyof RecordData> = {
  score: "s",
  sleep: "sl",
  stress: "st",
};

const UNIT_MAP: Record<MetricType, string> = {
  score: "점",
  sleep: "시간",
  stress: "",
};

interface SkinCalendarGridProps {
  weeks: (number | null)[][];
  selectedDay: number;
  today: number;
  isCurrentMonthYear: boolean;
  isFutureMonth: boolean;
  monthLoading: boolean;
  recordMap: Map<number, number>;
  onDayClick: (day: number) => void;
}


export const SkinGraphWidget: React.FC<SkinCalendarGridProps> = ({
  weeks,
  selectedDay,
  today,
  isCurrentMonthYear,
  isFutureMonth,
  monthLoading,
  recordMap,
  onDayClick,
}) => {


  
  const [metric, setMetric] = useState<MetricType>("score");
  // 기준 날짜 상태 (2026년 11월 12일 기준)
  const [selectedDate, setSelectedDate] = useState<Date>(
    new Date(2026, 10, 12),
  );

  // 💡 자체 더미 데이터 생성 함수 (날짜별로 가상의 점수, 수면, 스트레스 반환)
  const getDummyDataForDate = (date: Date): RecordData | null => {
    const day = date.getDate();

    // 특정 날짜(예: 4의 배수 일자)는 기록이 없는 상태(null)로 테스트
    if (day % 4 === 0) return null;

    const s = 65 + ((day * 7) % 30); // 65 ~ 95점 사이
    const sl = 5.5 + (day % 4); // 5.5 ~ 8.5시간 사이
    const st = (day % 5) + 1; // 1 ~ 5 사이 스트레스

    return { s, sl, st };
  };

  // 주간 날짜 배열 생성 (일요일 ~ 토요일)
  const getWeekDays = (d: Date) => {
    const start = new Date(
      d.getFullYear(),
      d.getMonth(),
      d.getDate() - d.getDay(),
    );
    return Array.from({ length: 7 }, (_, i) => {
      return new Date(
        start.getFullYear(),
        start.getMonth(),
        start.getDate() + i,
      );
    });
  };

  const weekDays = getWeekDays(selectedDate);
  const k = KEY_MAP[metric];

  const vals = weekDays.map((d) => {
    const r = getDummyDataForDate(d);
    return r ? r[k] : null;
  });

  const gotVals = vals.filter((v): v is number => v !== null);
  const avg = gotVals.length
    ? gotVals.reduce((a, b) => a + b, 0) / gotVals.length
    : 0;

  const getTone = (m: MetricType, v: number) => {
    if (m === "score") return v >= 80 ? "ok" : v >= 70 ? "mid" : "warn";
    if (m === "sleep") return v >= 7 ? "ok" : v >= 6 ? "mid" : "warn";
    return v <= 2 ? "ok" : v === 3 ? "mid" : "warn";
  };

  const formatVal = (v: number) => String(Math.round(v * 10) / 10);
  const tipText = (v: number) =>
    metric === "stress" ? `${v} / 5` : `${formatVal(v)}${UNIT_MAP[metric]}`;

  // SVG 좌표 계산
  const xs = [34, 82.67, 131.34, 180.01, 228.68, 277.35, 326];
  const y0 = 136;
  const getY = (v: number) =>
    metric === "sleep" ? y0 - v * 11.4 : y0 - ((v - 50) / 50) * 114;

  const startMonth = weekDays[0].getMonth() + 1;
  const startDate = weekDays[0].getDate();
  const endMonth = weekDays[6].getMonth() + 1;
  const endDate = weekDays[6].getDate();

  const selectedRecord = getDummyDataForDate(selectedDate);
  const activeDayIndex = weekDays.findIndex(
    (d) => d.toDateString() === selectedDate.toDateString(),
  );

  // 주간 이동 핸들러
  const handlePrevWeek = () => {
    const prev = new Date(selectedDate);
    prev.setDate(prev.getDate() - 7);
    setSelectedDate(prev);
  };

  const handleNextWeek = () => {
    const next = new Date(selectedDate);
    next.setDate(next.getDate() + 7);
    setSelectedDate(next);
  };

  return (
    <section className={styles.card}>
      {/* 헤더 및 주간 이동 버튼 */}
      <div className={styles.gh}>
        <div>
          <div className={styles.wl}>
            {startMonth}월 {startDate}일 – {endMonth}월 {endDate}일
          </div>
          <div className={styles.ws}>
            {gotVals.length
              ? `평균 ${metric === "stress" ? `${formatVal(avg)} / 5` : `${formatVal(avg)}${UNIT_MAP[metric]}`} · ${gotVals.length}일 기록 기준`
              : "이 주에는 기록이 없어요"}
          </div>
        </div>
        <div className={styles.wn}>
          <button
            type="button"
            className={styles.nav}
            onClick={handlePrevWeek}
            aria-label="이전 주"
          >
            ‹
          </button>
          <button
            type="button"
            className={styles.nav}
            onClick={handleNextWeek}
            aria-label="다음 주"
          >
            ›
          </button>
        </div>
      </div>

      {/* 탭 메뉴 */}
      <div className={styles.tabs} role="tablist">
        {(["score", "sleep", "stress"] as MetricType[]).map((m) => (
          <button
            key={m}
            type="button"
            className={styles.tab}
            role="tab"
            aria-selected={metric === m}
            onClick={() => setMetric(m)}
          >
            {m === "score" ? "피부 점수" : m === "sleep" ? "수면" : "스트레스"}
          </button>
        ))}
      </div>

      {/* SVG 그래프 영역 */}
      <svg
        className={styles.g}
        viewBox="0 0 360 176"
        role="group"
        aria-label="주간 그래프"
      >
        <defs>
          <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--accent)" stopOpacity=".28" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* 기준선 */}
        {(metric === "sleep" ? [0, 5, 10] : [50, 75, 100]).map((g) => (
          <g key={g}>
            <line
              className={styles.gl}
              x1="26"
              x2="344"
              y1={getY(g)}
              y2={getY(g)}
            />
            <text className={styles.ax} x="4" y={getY(g) + 3.5}>
              {g}
            </text>
          </g>
        ))}

        {/* 그래프 본문 (수면은 바, 나머지는 라인) */}
        {metric === "sleep" ? (
          vals.map((v, i) => {
            if (v === null) return null;
            const hh = v * 11.4;
            const tone = getTone("sleep", v);
            return (
              <rect
                key={i}
                className={styles.bar}
                x={xs[i] - 12}
                y={y0 - hh}
                width="24"
                height={hh}
                rx="7"
                style={{ fill: `var(--${tone})` }}
              />
            );
          })
        ) : (
          <>
            {(() => {
              const segs: [number, number][][] = [];
              let cur: [number, number][] = [];
              vals.forEach((v, i) => {
                if (v === null) {
                  if (cur.length) segs.push(cur);
                  cur = [];
                } else {
                  cur.push([xs[i], getY(v)]);
                }
              });
              if (cur.length) segs.push(cur);

              return segs.map((s, idx) => {
                const pathStr = s
                  .map((q, j) => `${j ? "L" : "M"}${q[0]} ${q[1]}`)
                  .join("");
                return (
                  <React.Fragment key={idx}>
                    <path
                      className={styles.ar}
                      fill="url(#ag)"
                      d={`${pathStr}L${s[s.length - 1][0]} ${y0}L${s[0][0]} ${y0}Z`}
                    />
                    <path className={styles.ln} pathLength="1" d={pathStr} />
                  </React.Fragment>
                );
              });
            })()}

            {vals.map((v, i) => {
              if (v === null) return null;
              const tone = getTone(metric, v);
              return (
                <circle
                  key={i}
                  className={styles.pt}
                  cx={xs[i]}
                  cy={getY(v)}
                  r="5"
                  style={{ fill: `var(--${tone})` }}
                />
              );
            })}
          </>
        )}

        {/* 하단 날짜 레이블 및 클릭 영역 */}
        {weekDays.map((d, i) => {
          const isFut = d > new Date();
          return (
            <g key={i}>
              {!isFut && vals[i] === null && (
                <circle className={styles.miss} cx={xs[i]} cy={y0} r="3" />
              )}
              <text
                className={`${styles.dl} ${isFut ? styles.dim : ""}`}
                x={xs[i]}
                y="152"
              >
                {"일월화수목금토"[i]}
              </text>
              <text
                className={`${styles.dn} ${isFut ? styles.dim : ""}`}
                x={xs[i]}
                y="168"
              >
                {d.getDate()}
              </text>
              {!isFut && (
                <rect
                  className={styles.hit}
                  x={xs[i] - 24}
                  y="0"
                  width="48"
                  height="176"
                  role="button"
                  tabIndex={0}
                  aria-label={`${d.getMonth() + 1}월 ${d.getDate()}일 선택`}
                  onClick={() => setSelectedDate(d)}
                />
              )}
            </g>
          );
        })}

        {/* 선택된 날짜 하이라이트 및 툴팁 */}
        {activeDayIndex > -1 && (
          <g>
            <rect
              className={styles.band}
              x={xs[activeDayIndex] - 24}
              y="6"
              width="48"
              height="166"
              rx="14"
            />
            {vals[activeDayIndex] !== null && (
              <g className={styles.tip}>
                <rect
                  x={xs[activeDayIndex] - 29}
                  y={Math.max(2, getY(vals[activeDayIndex]!) - 38)}
                  width="58"
                  height="22"
                  rx="8"
                />
                <text
                  x={xs[activeDayIndex]}
                  y={Math.max(2, getY(vals[activeDayIndex]!) - 38) + 15}
                >
                  {tipText(vals[activeDayIndex]!)}
                </text>
              </g>
            )}
          </g>
        )}
      </svg>

      {/* 하단 상세 미니 카드 영역 */}
      <div className={styles.detail}>
        <div className={styles.dt}>
          {selectedDate.getMonth() + 1}월 {selectedDate.getDate()}일{" "}
          {"일월화수목금토"[selectedDate.getDay()]}요일
        </div>
        <div className={styles.dv}>
          {selectedRecord ? (
            <>
              <div className={styles.mini}>
                <small>점수</small>
                <b>{selectedRecord.s}점</b>
                <i
                  className={`shp ${styles[getTone("score", selectedRecord.s)]}`}
                />
              </div>
              <div className={styles.mini}>
                <small>수면</small>
                <b>{selectedRecord.sl}시간</b>
                <i
                  className={`shp ${styles[getTone("sleep", selectedRecord.sl)]}`}
                />
              </div>
              <div className={styles.mini}>
                <small>스트레스</small>
                <b>{selectedRecord.st} / 5</b>
                <i
                  className={`shp ${styles[getTone("stress", selectedRecord.st)]}`}
                />
              </div>
            </>
          ) : (
            <div className={styles.none}>이 날은 기록이 없어요</div>
          )}
        </div>
      </div>
    </section>
  );
};


import React from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
} from "recharts";
import { Card } from "@/shared/ui/Card";
import styles from "./SkinGraphWidget.module.css";
import { getWeeklyDates } from "@/shared/lib/dateUtils"; // 주간 날짜 추출 유틸 경로에 맞게 수정

interface SkinDataPoint {
  date: string; // 예: "2026-11-08"
  condition: number; // 점수 또는 1~5점 척도
}

interface SkinGraphWidgetProps {
  data?: SkinDataPoint[];
  year: number; // 💡 부모로부터 받아올 연도
  month: number; // 💡 부모로부터 받아올 월
  selectedDay: number; // 💡 부모로부터 받아올 선택된 일
}

export const SkinGraphWidget: React.FC<SkinGraphWidgetProps> = ({
  data,
  year,
  month,
  selectedDay,
}) => {
  // 1. 선택된 날짜가 속한 주의 일요일~토요일(7일) 날짜 배열을 가져옴
  const weekDays = getWeeklyDates(year, month, selectedDay);

  // 2. 전달받은 데이터를 빠르게 조회하기 위한 Map 변환
  const recordMap = new Map<string, number>();
  data?.forEach((item) => {
    // 1~5점 척도인 경우 100점 만점으로 환산 예시 (아니라면 그대로 사용)
    const scoreValue =
      item.condition <= 5 ? item.condition * 20 : item.condition;
    recordMap.set(item.date, scoreValue);
  });

  // 3. 7일치 고정 뼈대에 매핑 (기록이 없거나 미래 날짜면 null 처리하여 여백/끊김 표현)
  const chartData = weekDays.map((w) => {
    const score = recordMap.get(w.formattedDate);
    return {
      day: w.day, // X축에 표시될 일자 (예: 8, 9, 10...)
      score: score !== undefined ? score : null, // 데이터가 없거나 미래 날짜면 null (빈 여백)
    };
  });

  return (
    <Card>
      <div className={styles.sec}>
        <h2>피부 컨디션 추이</h2>
        <span>
          {month}월 {weekDays[0].day}일 ~ {month}월 {weekDays[6].day}일 (주간)
        </span>
      </div>

      <div className={styles.graphContainer}>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart
            data={chartData}
            margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
          >
            <XAxis
              dataKey="day"
              stroke="#6b7280"
              fontSize={11}
              tickFormatter={(val) => `${val}일`}
              tickLine={false}
              axisLine={{ stroke: "#333333" }}
            />
            <YAxis
              stroke="#6b7280"
              fontSize={11}
              domain={[0, 100]}
              tickLine={false}
              axisLine={{ stroke: "#333333" }}
            />

            {/* 가로 분리선 */}
            <ReferenceLine y={25} stroke="#e5e7eb" strokeDasharray="3 3" />
            <ReferenceLine y={50} stroke="#e5e7eb" strokeDasharray="3 3" />
            <ReferenceLine y={75} stroke="#e5e7eb" strokeDasharray="3 3" />

            <Tooltip
              contentStyle={{
                background: "#1e1e1e",
                border: "1px solid #333333",
                borderRadius: "8px",
                fontSize: "12px",
                color: "#f3f4f6",
                boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
              }}
              formatter={(value) =>
                value !== null
                  ? [`${value}점`, "컨디션 점수"]
                  : ["기록 없음", ""]
              }
              labelFormatter={(label) => `${label}일`}
            />

            <Line
              type="linear"
              dataKey="score"
              stroke="#5f8f7e"
              strokeWidth={2}
              dot={{ fill: "#f1f2f3", r: 6, strokeWidth: 1 }}
              activeDot={{ r: 5, stroke: "#ffffff", strokeWidth: 1 }}
              connectNulls={false} // 💡 데이터가 없는 구간(미래 날짜 등)은 선을 잇지 않고 비워둠
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
"use client";

import { SkinRecordData } from "@/entities/skin-record/model";
import { useSkinWeeklyCache } from "../../model/useSkinWeeklyCache";
import styles from "./ImportPreviousRecordModal.module.css";
import { useState } from "react";

export interface PreviousRoutineData {
  am: string[];
  pm: string[];
}

export interface PreviousRecordItem {
  key: string;
  label: string; // 예: "어제", "11/14", "11/13"
  subLabel?: string; // 예: "11/15", "그제", "3일 전"
  routine?: PreviousRoutineData | null;
  meals?: (string | null | undefined)[] | null; // [아침, 점심, 저녁, 간식]
}

export interface ImportSelectionResult {
  dateKey: string;
  dateLabel: string;
  includeRoutine: boolean;
  includeMeals: boolean;
  routine?: PreviousRoutineData;
  meals?: string[];
}

interface ImportPreviousRecordButtonProps {
  onClick: () => void;
  label?: string;
  className?: string;
}

interface ImportPreviousRecordModalProps {
  onClose: () => void;
  onConfirm: (result: ImportSelectionResult) => void;
}
export const ImportPreviousRecordModal: React.FC<
  ImportPreviousRecordModalProps
> = ({ onClose, onConfirm }) => {
  const { recentRecord } = useSkinWeeklyCache();
  const safeCachedWeekly = recentRecord ? recentRecord : [];

  const validWeekly = safeCachedWeekly
    .slice(1)
    .filter(
      (item): item is SkinRecordData & { date: string } =>
        typeof item.date === "string" && item.date.length > 0,
    );

  // 2. 선택된 항목 전체 데이터를 담는 state (초기값은 첫 번째 항목 또는 null)
  const [selectedItem, setSelectedItem] = useState<SkinRecordData>(
    () => validWeekly[0] ?? null,
  );

  const [pickRoutine, setPickRoutine] = useState(false);
  const [pickMeals, setPickMeals] = useState(false);

  return (
    <div
      className={styles.sheetDialog}
      //   aria-labelledby={titleId}
      //   onClick={handleBackdropClick}
    >
      <div className={styles.sh}>
        <div className={styles.grab} />
        <button
          onClick={() => {
            console.log(safeCachedWeekly);
          }}
        >
          gd
        </button>
        <div className={styles.hd}>
          <h2>이전 기록 불러오기</h2>
        </div>
        <p className={styles.sub}>다시 쓰고 싶은 항목만 가져올 수 있어요</p>

        <div
          className={styles.dates}
          role="radiogroup"
          aria-label="불러올 날짜"
        >
          {safeCachedWeekly
            .filter((item) => Boolean(item.date)) // date가 없는 항목 제거
            .map((item) => {
              const shortDate = item.date?.slice(5).replace("-", "/");
              const isSelected = selectedItem?.date === item.date;
              return (
                <button
                  key={item.date}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setSelectedItem(item)} // 클릭 시 해당 item 데이터를 state에 저장
                  //   onClick={() => console.log(item)} // 클릭 시 해당 item 데이터를 state에 저장
                  className={`${styles.dt} ${isSelected ? styles.active : ""}`}
                >
                  {shortDate}
                </button>
              );
            })}
        </div>

        <div>
          <button
            type="button"
            role="checkbox"
            // aria-checked={canImportRoutine}
            // aria-disabled={!hasRoutine}
            className={styles.opt}
            // onClick={() => {
            //   if (!hasRoutine) return;
            //   setPickRoutine((prev) => !prev);
            // }}
          >
            <span className={styles.ck}>
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            </span>
            <span>
              <b>세안 루트</b>
              <small>
                아침{selectedItem.routineAm?.length}단계 · 저녁
                {selectedItem.routinePm?.length}단계{" "}
              </small>
            </span>
          </button>

          <button
            type="button"
            role="checkbox"
            // aria-checked={canImportMeals}
            // aria-disabled={filledMealCount === 0}
            className={styles.opt}
            // onClick={() => {
            //   if (filledMealCount === 0) return;
            //   setPickMeals((prev) => !prev);
            // }}
          >
            <span className={styles.ck}>
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            </span>
            <span>
              <b>식단</b>
              <small>
                {selectedItem.breakfast}·{selectedItem.lunch}·
                {selectedItem.dinner}{" "}
              </small>
            </span>
          </button>
        </div>

        <p className={styles.note}>
          수면, 스트레스, 피부 사진, 특이사항은 그날의 기록이라서 오늘 새로 남겨
          주세요. 이미 입력한 식단 칸은 그대로 두고 빈 칸만 채워요.
        </p>

        <button
          type="button"
          className={styles.go}
          //   aria-disabled={!canSubmit}
          //   onClick={handleConfirm}
        >
          불러오기
        </button>
        <button type="button" className={styles.cancel} onClick={onClose}>
          취소
        </button>
      </div>
    </div>
  );
};
import React from "react";
import styles from "./NoteAndTagCard.module.css";

// 기본 태그 리스트 (내부 고정값)
const DEFAULT_TAG_LIST = ["트러블", "건조함", "붉어짐", "번들거림", "가려움"];

interface NoteAndTagCardProps {
  note: string[];
  onNoteChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void; // 👈 이 타입
}

export const NoteAndTagCard: React.FC<NoteAndTagCardProps> = ({
  note,
  onNoteChange,
}) => {
  const safeNote = typeof note === "string" ? note : "";
  const cleanSteps: string[] = Array.isArray(safeNote)
    ? safeNote
    : typeof safeNote === "string"
      ? safeNote
          .replace(/[\[\]]/g, "")
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      : [];
  return (
    <section className={styles.card}>
      <div className={styles.lb}>
        <label htmlFor="note">특이사항</label>
      </div>
      <div className={`chips ${styles.tags}`}>
        {DEFAULT_TAG_LIST.map((tag, idx) => {
          const isChecked = cleanSteps.includes(tag);
          return (
            <React.Fragment key={tag}>
              <input
                type="checkbox"
                id={`t${idx}`}
                checked={isChecked}
                // onChange={() => onTagToggle(tag)}
                className={styles.hiddenInput}
              />
              <label htmlFor={`t${idx}`} className={styles.chipLabel}>
                {tag}
              </label>
            </React.Fragment>
          );
        })}
      </div>
      <textarea
        id="note"
        placeholder="오늘 피부에서 느낀 점이나 평소와 다른 점을 적어 주세요"
        value={note}
        onChange={onNoteChange}
        className={styles.textarea}
      />
    </section>
  );
};



"use client";

import React, { useMemo, useState } from "react";
import { Card } from "@/shared/ui/Card";
import styles from "./AiAnalysisWidget.module.css";
import { SkinRecordData } from "@/entities/skin-record/model";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/shared/lib/querykeys";
import { getSkinSaveRecords } from "@/entities/skin-record/api/saveRecord";
import { getWeeklyDates } from "@/shared/lib/dateUtils";
import { useSkinWeekly } from "@/widgets/skin-graph/model/useSkinGraph";

export interface SkinProfileDummy {
  id: string;
  name: string;
  ageGroup: "10대" | "20대" | "30대" | "40대 이상";
  gender: "남성" | "여성" | "기타";
  skinType: "건성" | "지성" | "복합성" | "민감성" | "중성";
  concerns: string[];
  avoidIngredients: string[];
  skin: unknown[];
}

export interface WeeklyAiAnalysisResult {
  comparedWithLastWeekSummary: string;
  causalAnalysis: string;
  suspiciousPoints: string[];
  actionableRecommendations: string;
  dietRecommendation: string;
  cosmeticRecommendation: string;
}

interface AiAnalysisWidgetProps {
  daysLeft?: number;
  progressPercent?: number;
  isSunday?: boolean;
}

const KIM_HAN_SUNG_PROFILE: SkinProfileDummy = {
  id: "user-kim-han-sung-20s",
  name: "김한성",
  ageGroup: "20대",
  gender: "남성",
  skinType: "복합성",
  concerns: ["여드름", "피부결"],
  avoidIngredients: ["레티놀"],
  skin: [],
};

export const AiAnalysisWidget: React.FC<AiAnalysisWidgetProps> = ({
  daysLeft = 3,
  progressPercent = 57,
  isSunday = false,
}) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] =
    useState<WeeklyAiAnalysisResult | null>(null);

  const {
    data: savedRecords,
    isLoading: isSavedLoading,
    isError: isSavedError,
    refetch: refetchSavedRecords,
  } = useQuery<SkinRecordData[]>({
    queryKey: queryKeys.skin.saveRecord(),
    queryFn: () => getSkinSaveRecords(),
  });
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const selectedDay = now.getDate();
  const week = Math.ceil(selectedDay / 7);

  const weekDays = useMemo(() => {
    return getWeeklyDates(year, month, selectedDay);
  }, [year, month, selectedDay]);

  const formattedDates = weekDays.map((v) => v.formattedDate)[0];
  const { skinGraph, refetch } = useSkinWeekly({
    year,
    month,
    selectedDay,
    week: formattedDates,
  });

  const handleWeeklyAiAnalysis = async () => {
    const targetRecords =
      Array.isArray(skinGraph) && skinGraph.length > 0
        ? skinGraph
        : (savedRecords ?? []);

    if (targetRecords.length === 0) {
      alert("분석할 주간 기록이 없습니다.");
      return;
    }

    try {
      setIsAnalyzing(true);

      const payload = {
        profile: KIM_HAN_SUNG_PROFILE,
        weeklyRecords: targetRecords,
        prevSkinData: savedRecords ?? null,
      };

      const res = await fetch("/api/gemini/skin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "분석 요청 실패");
      }

      setAnalysisResult(json.data);
    } catch (err) {
      console.error(err);
      alert("AI 분석 중 오류가 발생했습니다.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <Card className={styles.aiCard}>
      <div>
        <span className={styles.title}>이번 주 피부 분석</span>
        <small className={styles.desc}>
          기록을 분석하고 있어요 · D-{daysLeft}
        </small>
        <div className={styles.bar}>
          <div
            className={styles.barFill}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        {isSavedError && (
          <small>
            저장된 기록 조회 실패{" "}
            <button type="button" onClick={() => refetchSavedRecords()}>
              재시도
            </button>
          </small>
        )}
      </div>

      {/* {isSunday && ( */}
      <button
        type="button"
        className={styles.previewBtn}
        onClick={handleWeeklyAiAnalysis}
        disabled={isAnalyzing || isSavedLoading}
      >
        {isAnalyzing ? "분석 중..." : "분석하기"}
      </button>
      {/* )} */}

      {analysisResult && (
        <div>
          <p>{analysisResult.comparedWithLastWeekSummary}</p>
          <p>{analysisResult.causalAnalysis}</p>
          {analysisResult.suspiciousPoints?.length > 0 && (
            <ul>
              {analysisResult.suspiciousPoints.map((point, idx) => (
                <li key={idx}>{point}</li>
              ))}
            </ul>
          )}
          <p>{analysisResult.actionableRecommendations}</p>
          <p>{analysisResult.dietRecommendation}</p>
          <p>{analysisResult.cosmeticRecommendation}</p>
        </div>
      )}
    </Card>
  );
};
피부 점수
3.2 → 3.8점
▲ 0.6 올랐어요
수면
6.4 → 7.1시간
▲ 0.7 늘었어요
스트레스
3.4 → 2.6 / 5
▼ 0.8 줄었어요
나의 패턴 · 최근 4주
스트레스가 낮은 날, 피부 점수가 평균 1점 더 높았어요
스트레스 1~2 · 9일
4.1점
스트레스 4~5 · 5일
3.1점
기록 14일 기준이에요. 함께 움직이는 경향일 뿐 원인이라고 단정할 수는 없어요. 기록이 쌓일수록 더 정확해져요.


import { NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import {
  GOAL_FIELDS,
  OBSERVATION_FIELDS,
  SUGGESTION_FIELDS,
  type EvaluationResult,
  type Observation,
  type Suggestion,
  type WeeklyGoal,
} from "./goals"; // 실제 경로에 맞게 수정

/* ---------- AI 스키마: field 를 첫 키로 고정 (propertyOrdering) ---------- */
const observationsSchema = {
  type: Type.ARRAY,
  description:
    "함께 살펴볼 점 최대 3개. 기록 항목 간 연결이나 변화 경향이 보이는 항목만 작성 데이터를 기반으로 공통적인 루틴을 예상해서 말해줘",
  items: {
    type: Type.OBJECT,
    propertyOrdering: ["field", "date", "text"],
    properties: {
      field: {
        type: Type.STRING,
        enum: [...OBSERVATION_FIELDS],
        description:
          "핵심 근거가 된 기록 칸의 키 (예: routinePm, breakfast, lunch, dinner, snack, sleepHours, stressScore, condition, selectedTags)",
      },
      date: { type: Type.STRING, description: "예: 11/19 또는 11/16~11/19" },
      text: {
        type: Type.STRING,
        description:
          "75자 이내, ~해요 체. 단순 사실 나열 대신 기록 간 연결 경향으로 서술",
      },
    },
    required: ["field", "date", "text"],
  },
};

const suggestionsSchema = {
  type: Type.ARRAY,
  description: "식단 또는 루틴 제안 최대 4개. 같은 field 는 최대 1개",
  items: {
    type: Type.OBJECT,
    propertyOrdering: [
      "field",
      "title",
      "item",
      "reason",
      "stepLabel",
      "ingredients",
      "addable",
    ],
    properties: {
      field: { type: Type.STRING, enum: [...SUGGESTION_FIELDS] },
      title: { type: Type.STRING, description: "제안 한 문장, 40자 이내" },
      item: {
        type: Type.STRING,
        description:
          "해당 기록 칸에 넣을 항목. 식단이면 음식·식재료, 루틴이면 단계명",
      },
      reason: { type: Type.STRING, description: "이유 한 문장, 60자 이내" },
      stepLabel: {
        type: Type.STRING,
        description: "루틴이면 위치(예: 토너 다음), 식단이면 빈 문자열",
      },
      ingredients: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "루틴이면 성분 최대 3개, 식단이면 빈 배열",
      },
      addable: {
        type: Type.BOOLEAN,
        description: "기록 칸에 항목으로 추가할 수 있으면 true",
      },
    },
    required: [
      "field",
      "title",
      "item",
      "reason",
      "stepLabel",
      "ingredients",
      "addable",
    ],
  },
};

const goalsSchema = {
  type: Type.ARRAY,
  description: "이번 주 목표 후보 2~3개. 같은 field 는 중복 금지",
  items: {
    type: Type.OBJECT,
    propertyOrdering: [
      "field",
      "title",
      "item",
      "threshold",
      "daysPerWeek",
      "reason",
    ],
    properties: {
      field: { type: Type.STRING, enum: [...GOAL_FIELDS] },
      title: {
        type: Type.STRING,
        description: "목표 한 문장, 30자 이내, '~해 봐요' 형태",
      },
      item: {
        type: Type.STRING,
        description:
          "routine/식단 field 면 단계명·식재료(예: 올리브유). 그 외 빈 문자열",
      },
      threshold: {
        type: Type.NUMBER,
        description:
          "sleepHours 면 목표 시간(이상), stressScore 면 목표 점수(이하). 그 외 0",
      },
      daysPerWeek: {
        type: Type.INTEGER,
        description: "일주일 중 목표 일수, 3~6",
      },
      reason: { type: Type.STRING, description: "이유 한 문장, 60자 이내" },
    },
    required: ["field", "title", "item", "threshold", "daysPerWeek", "reason"],
  },
};

/* ---------- systemInstruction 에 이어 붙일 규칙 ---------- */
const TAG_RULES = `
[이름표(field) 규칙]
- 기록 데이터의 키 이름이 곧 field 이름표다: breakfast, lunch, dinner, snack, routineAm, routinePm, sleepHours, stressScore, photos, condition, selectedTags.
- observations, suggestions, goals 의 모든 항목은 field 를 가장 먼저 쓰고, 근거가 된 기록 칸과 같은 field 를 고른다.
  · 11/19 dinner 에 라면이 있어서 나온 이야기 → field: dinner (lunch 가 아니다)
  · 아침 선크림 전 단계에 대한 제안 → field: routineAm, 저녁 보습 단계 → field: routinePm
- 식단 제안의 field 는 제안이 들어갈 끼니다. 근거가 된 끼니가 있으면 같은 끼니로, 없으면 다음에 시도할 끼니로 정한다.
- id 는 만들지 않는다.

[이번 주 목표 규칙]
- goals 에 이번 주 목표 후보를 2~3개 만든다. 이 항목은 비워 두지 않는다. 기록 칸이 있는 행동만 목표로 만든다.
- 문장의 시간대·행동으로 field 를 정한다.
  · "아침에 ~ 먹기/챙기기" → breakfast, "점심에 ~" → lunch, "저녁에 ~ 먹기" → dinner, 간식·카페 음료 → snack
  · "아침 세안/토너/세럼/선크림 바르기" → routineAm, "저녁 클렌징/보습/나이트 케어" → routinePm
  · 수면 시간 → sleepHours, 스트레스 관리 → stressScore, 사진 남기기 → photos
  예) "아침에 올리브유 잘 챙겨 먹기" → field: breakfast, item: 올리브유
- 대응하는 기록 칸이 없는 행동(예: 물 많이 마시기)은 목표로 만들지 않는다.
- 이미 매일 하고 있는 행동은 목표로 만들지 않는다. 제안(suggestions)과 이어지는 목표를 우선한다.
- daysPerWeek 는 지킬 수 있는 수준(3~6일)으로 정하고, title 은 "~해 봐요" 체로 쓴다.
`;

/* ---------- AI 응답 검증 + id 부여 ---------- */
const inList = <T extends readonly string[]>(
  list: T,
  v: unknown,
): v is T[number] =>
  typeof v === "string" && (list as readonly string[]).includes(v);

function normalizeResult(raw: any): EvaluationResult {
  const observations: Observation[] = (
    Array.isArray(raw?.observations) ? raw.observations : []
  )
    .filter((o: any) => inList(OBSERVATION_FIELDS, o?.field) && o?.text)
    .slice(0, 3);

  const seenS = new Set<string>();
  const suggestions: Suggestion[] = (
    Array.isArray(raw?.suggestions) ? raw.suggestions : []
  )
    .filter(
      (s: any) =>
        inList(SUGGESTION_FIELDS, s?.field) &&
        s?.title &&
        !seenS.has(s.field) &&
        seenS.add(s.field),
    )
    .slice(0, 4)
    .map((s: any, i: number) => ({
      field: s.field,
      title: s.title,
      item: s.item ?? "",
      reason: s.reason ?? "",
      stepLabel: s.stepLabel ?? "",
      ingredients: Array.isArray(s.ingredients)
        ? s.ingredients.slice(0, 3)
        : [],
      addable: Boolean(s.addable),
      id: `${s.field}-${i + 1}`,
    }));

  const seenG = new Set<string>();
  const goals: WeeklyGoal[] = (Array.isArray(raw?.goals) ? raw.goals : [])
    .filter(
      (g: any) =>
        inList(GOAL_FIELDS, g?.field) &&
        g?.title &&
        !seenG.has(g.field) &&
        seenG.add(g.field),
    )
    .slice(0, 3)
    .map((g: any, i: number) => ({
      field: g.field,
      title: g.title,
      item: g.item ?? "",
      threshold: Number(g.threshold) || 0,
      daysPerWeek: Math.min(
        7,
        Math.max(1, Math.round(Number(g.daysPerWeek) || 5)),
      ),
      reason: g.reason ?? "",
      id: `goal-${g.field}-${i + 1}`,
    }));

  return {
    headline: raw?.headline ?? "",
    summary: raw?.summary ?? "",
    observations,
    suggestions,
    goals,
  };
}

interface UserProfileInput {
  name?: string;
  ageGroup?: string;
  gender?: string;
  skinType?: string;
  concerns?: string[];
  avoidIngredients?: string[];
}

interface WeeklyRecordItem {
  date?: string;
  sleepHours?: number;
  stressScore?: number;
  condition?: number;
  breakfast?: string;
  lunch?: string;
  dinner?: string;
  snack?: string;
  routineAm?: string[];
  routinePm?: string[];
  selectedTags?: string[];
  tags?: string[];
  note?: string | string[];
  [key: string]: unknown;
}

function buildComputedStats(records: WeeklyRecordItem[]) {
  const validRecords = Array.isArray(records) ? records : [];
  const totalDays = validRecords.length;

  const sleepValues = validRecords
    .map((r) => r.sleepHours)
    .filter(
      (v): v is number => typeof v === "number" && !Number.isNaN(v) && v > 0,
    );
  const stressValues = validRecords
    .map((r) => r.stressScore)
    .filter(
      (v): v is number => typeof v === "number" && !Number.isNaN(v) && v > 0,
    );
  const conditionValues = validRecords
    .map((r) => r.condition)
    .filter(
      (v): v is number => typeof v === "number" && !Number.isNaN(v) && v > 0,
    );

  const avg = (arr: number[]) =>
    arr.length > 0
      ? Number((arr.reduce((acc, cur) => acc + cur, 0) / arr.length).toFixed(1))
      : null;

  return {
    recordedDaysCount: totalDays,
    isLessThanThreeDays: totalDays < 3,
    validSleepCount: sleepValues.length,
    averageSleepHours: avg(sleepValues),
    validStressCount: stressValues.length,
    averageStressScore: avg(stressValues),
    validConditionCount: conditionValues.length,
    averageCondition: avg(conditionValues),
  };
}

export async function POST(req: Request) {
  try {
    const apiKey =
      process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Server API Key Missing" },
        { status: 500 },
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const body = await req.json();
    const {
      profile,
      weeklyRecords = [],
      prevSkinData = null,
      lastWeekGoalResults = null,
      photos,
    } = body as {
      profile?: UserProfileInput;
      weeklyRecords?: WeeklyRecordItem[];
      prevSkinData?: unknown;
      lastWeekGoalResults?: unknown;
      persona?: { name?: string; roleTag?: string };
      photos?: string[];
    };

    const avoidList =
      profile?.avoidIngredients && profile.avoidIngredients.length > 0
        ? profile.avoidIngredients.join(", ")
        : "없음";

    const computedStats = buildComputedStats(weeklyRecords);

    const systemInstruction = `
너는 사용자의 피부 기록을 함께 살펴보는 차분하고 다정한 스킨케어 코치다.
진단이나 처방은 하지 않고, 기록에서 보이는 경향과 내일 시도해 볼 방향을 제안한다.

[핵심 분석 규칙]
1. **저번 주 대비 유사 항목 논외 처리 (매우 중요)**:
   - 저번 주 데이터(prevSkinData)와 비교했을 때 평균 수면 시간, 스트레스 수준, 식단 경향, 루틴, 태그 빈도 등 **비슷한 수준이거나 큰 차이가 없는 요소는 반드시 '논외'로 치고** 장황하게 늘어놓지 마라. (예: "평균 수면 시간이 저번 주와 비슷하므로 수면 변화는 논외로 둡니다.")
   - 저번 주와 달라진 지점이나 이번 주 기록에서 뚜렷하게 포착된 패턴 위주로 다뤄라.
2. **데이터 기반 인과관계 & 지향적 피드백**:
   - 기록된 날짜, 식단, 루틴, 태그, 컨디션 점수를 근거로 인과관계를 설명하라.
   - 예) 특정 저녁 메뉴(예: 떡볶이 등 자극적·고탄수·매운 음식)를 먹은 다음 날 컨디션이나 트러블/붓기/유분이 나빠지는 패턴이 보이면 이를 명확히 짚고, 앞으로 어떻게 행동하면 좋을지 **실천 가능하고 지향적인 방향**을 제시하라.
   - 붉은기("붉어짐" 태그 또는 관련 기록)가 이어지는 흐름이 보이면 진정 위주의 케어(예: 시카/병풀 추출물 등 진정 성분 활용)를 지향적으로 제안하라.
3. **유저 프로필 & 기피 성분 엄수**:
   - 유저 프로필(연령대, 성별, 피부 타입, 고민, 피하고 싶은 성분)을 반드시 고려하라.
   - 특히 **피하고 싶은 성분(${avoidList})**에 해당하는 성분이나 제품은 절대로 추천하지 마라.
4. **의심 포인트(suspiciousPoints) 별도 추출**:
   - 확정된 사실은 아니지만 데이터상 연관성이 의심되는 지점(식단-컨디션 연계, 특정 루틴 누락이나 태그 반복, 시간대/패턴 의심 등)을 배열로 정리하라. 모든 문장은 제공된 기록 데이터에 근거해야 한다.

[말투 규칙]
- 모든 문장은 "~해요" 체로, 판단이 아니라 "다음에 해볼 방향"을 제안하는 어조로 쓴다.
  예) "수분을 조금 더 채워 주면 좋아요", "채소를 곁들여 보면 어떨까요?"
- "~됩니다", "~권장합니다", "~확인됩니다" 같은 보고서체와 "나빠졌어요", "문제예요" 같은 단정적 부정 표현은 쓰지 않는다.
- 잘한 점을 한 문장 먼저 인정한 뒤 제안으로 넘어간다.
- 인과관계는 "~한 날이 이어졌어요", "~한 경향이 보여요"까지만 말하고 원인이라고 단정하지 않는다.

[데이터 규칙]
- 숫자(평균, 증감, 일수)는 직접 계산하지 말고 입력의 [계산된 통계]에 있는 값만 쓴다. 없는 숫자는 만들지 않는다.
- 기록에서 0은 미입력이다. 점수 0, 수면 0시간을 실제 값처럼 해석하지 않는다.
- 지난주와 비슷한 항목은 아예 언급하지 않는다. "논외", "비슷해서 제외" 같은 말도 쓰지 않는다.
- 근거가 되는 날짜는 "11/19"처럼 쓰고, 기록에 실제로 있는 날짜와 식단, 루틴, 태그만 인용한다.
- 지난주 기록이 없거나 이번 주 기록이 3일 미만이면 제안 개수를 줄이고, summary에 기록이 쌓이면 더 정확해진다고 안내한다.

[제안 규칙]
- 피하고 싶은 성분(${avoidList})은 제안하지 않고, 제외했다는 설명도 쓰지 않는다.
- 화장품은 브랜드나 제품명이 아니라 "단계 + 성분" 중심으로 제안한다. 사용자가 이미 쓰는 제품은 언급해도 된다.
- 식단·화장품 제안(suggestions)은 최대 4개(같은 field 최대 1개)로 제안한다.
- 모든 텍스트는 한국어이며, 길이 제한을 지킨다.
${TAG_RULES}
`;

    const responseSchema = {
      type: Type.OBJECT,
      propertyOrdering: [
        "headline",
        "summary",
        "observations",
        "suggestions",
        "goals",
      ],
      properties: {
        headline: {
          type: Type.STRING,
          description: "한 줄 총평, 28자 이내, ~해요 체",
        },
        summary: {
          type: Type.STRING,
          description: "잘한 점 1문장 + 내일 방향 1문장, 총 2문장",
        },
        observations: observationsSchema,
        suggestions: suggestionsSchema,
        goals: goalsSchema,
      },
      required: ["headline", "summary", "observations", "suggestions", "goals"],
    };

    const imageParts = Array.isArray(photos)
      ? photos
          .filter(
            (item): item is string =>
              typeof item === "string" && item.length > 0,
          )
          .slice(0, 3)
          .map((photoUrlOrBase64) => ({
            inlineData: {
              data: photoUrlOrBase64.replace(
                /^data:image\/[a-zA-Z0-9+.-]+;base64,/,
                "",
              ),
              mimeType: "image/jpeg",
            },
          }))
      : [];

    const userPrompt = `
[유저 프로필]
${JSON.stringify(profile ?? {}, null, 2)}

[계산된 통계]
${JSON.stringify(computedStats, null, 2)}

[지난주 데이터]
${JSON.stringify(prevSkinData ?? null, null, 2)}

[지난주 목표 결과]
${JSON.stringify(lastWeekGoalResults ?? null, null, 2)}

[이번 주 기록] (키 이름이 field 이름표)
${JSON.stringify(weeklyRecords, null, 2)}

위 규칙과 스키마에 맞춰 JSON으로 응답해줘. goals 는 반드시 2~3개를 채워줘.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: [userPrompt, ...imageParts],
      config: {
        systemInstruction,
        temperature: 0.4,
        responseMimeType: "application/json",
        responseSchema,
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response from Gemini");
    }

    const normalizedData = normalizeResult(JSON.parse(resultText));

    return NextResponse.json({
      success: true,
      data: normalizedData,
      computedStats,
    });
  } catch (error: unknown) {
    console.error("Weekly Skin Analysis API Error:", error);
    return NextResponse.json(
      {
        error: "Failed to analyze weekly skin data",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
observations
: 
Array(3)
0
: 
{field: 'routinePm', date: '11/16~11/19', text: '저녁 케어가 비어 있는 날이 이어졌어요.'}
1
: 
{field: 'breakfast', date: '11/19', text: '아침으로 라면을 섭취하신 기록이 보여요.'}
2
: 
{field: 'selectedTags', date: '11/20', text: '건조함과 트러블, 번들거림 태그가 함께 기록되었어요.'}
length
: 
3
[[Prototype]]
: 
Array(0)
suggestions
: 
Array(2)
0
: 
{field: 'routinePm', title: '저녁 세안 후 수분 진정 크림을 발라보세요.', item: '수분 진정 크림', reason: '저녁 세안 후 진정 보습을 더해주면 피부 결 정돈에 도움이 돼요.', stepLabel: '클렌징 다음 단계', …}
1
: 
{field: 'breakfast', title: '아침 식사에 수분이 많은 과일을 곁들여 보세요.', item: '사과', reason: '신선한 과일 섭취는 피부에 수분과 비타민을 보충해 줘요.', stepLabel: '', …}
length
: 
2
[[Prototype]]
: 
Array(0)
summary
"사과와 닭가슴살 위주의 건강한 식단을 챙겨주신 점이 참 좋아요. 저녁 보습 케어를 조금 더 챙겨주시면 촉촉함을 유지하기에 더욱 좋아요."