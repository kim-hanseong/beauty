"use client";

import { useEffect, useMemo, useState } from "react";
import { SkinRecordData } from "@/entities/skin-record/model";
import { useSkinWeeklyCache } from "../../model/useSkinWeeklyCache";
import styles from "./ImportPreviousRecordModal.module.css";
import { ImportRecordEmpty } from "./ImportRecordEmpty";
import { ImportRecordError } from "./ImportRecordError";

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

interface ImportPreviousRecordModalProps {
  onClose: () => void;
  onConfirm: (result: ImportSelectionResult) => void;
}

export const ImportPreviousRecordModal: React.FC<
  ImportPreviousRecordModalProps
> = ({ onClose, onConfirm }) => {
  const { recentRecord, isError, refetch } = useSkinWeeklyCache();

  // 날짜가 있는 기록만 추려서 최신순 정렬 (필요에 따라 .slice(1) 여부만 조정하세요)
  const dateRecords = useMemo(() => {
    const list = Array.isArray(recentRecord) ? recentRecord : [];
    return list
      .filter(
        (item): item is SkinRecordData & { date: string } =>
          typeof item.date === "string" && item.date.length > 0,
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [recentRecord]);

  // 객체 전체가 아니라 '선택된 날짜 문자열'만 state로 보관
  const [selectedDate, setSelectedDate] = useState<string | null>(
    () => dateRecords[0]?.date ?? null,
  );
  const [pickRoutine, setPickRoutine] = useState(true);
  const [pickMeals, setPickMeals] = useState(true);

  // 목록이 바뀌었을 때 기존 selectedDate가 없다면 첫 번째 날짜로 보정
  useEffect(() => {
    if (dateRecords.length === 0) {
      setSelectedDate(null);
      return;
    }
    const exists = dateRecords.some((item) => item.date === selectedDate);
    if (!exists) {
      setSelectedDate(dateRecords[0].date);
    }
  }, [dateRecords, selectedDate]);

  // 항상 최신 dateRecords에서 해당 날짜 데이터를 꺼냄
  const selectedRecord = useMemo(
    () => dateRecords.find((item) => item.date === selectedDate) ?? null,
    [dateRecords, selectedDate],
  );

  const amSteps = selectedRecord?.routineAm ?? [];
  const pmSteps = selectedRecord?.routinePm ?? [];
  const hasRoutine = amSteps.length > 0 || pmSteps.length > 0;

  const meals = [
    selectedRecord?.breakfast ?? "",
    selectedRecord?.lunch ?? "",
    selectedRecord?.dinner ?? "",
    selectedRecord?.snack ?? "",
  ];
  const hasMeals = meals.some((m) => m.trim().length > 0);
  const canSubmit = Boolean(
    selectedRecord && ((pickRoutine && hasRoutine) || (pickMeals && hasMeals)),
  );

  const mealSummary = [
    selectedRecord?.breakfast,
    selectedRecord?.lunch,
    selectedRecord?.dinner,
    selectedRecord?.snack,
  ]
    .filter((m): m is string => Boolean(m && m.trim()))
    .join(" · ");

  const handleConfirm = () => {
    if (!selectedRecord || !canSubmit) return;

    onConfirm({
      dateKey: selectedRecord.date,
      dateLabel: selectedRecord.date.slice(5).replace("-", "/"),
      includeRoutine: pickRoutine && hasRoutine,
      includeMeals: pickMeals && hasMeals,
      routine: {
        am: amSteps,
        pm: pmSteps,
      },
      meals,
    });
  };

  if (isError) {
    return <ImportRecordError onClose={onClose} onRetry={refetch} />;
  }

  if (!recentRecord || dateRecords.length === 0) {
    return <ImportRecordEmpty onClose={onClose} />;
  }

  return (
    <div className={styles.sheetDialog}>
      <div className={styles.sh}>
        <div className={styles.grab} />
        <div className={styles.hd}>
          <h2>이전 기록 불러오기</h2>
        </div>

        <p className={styles.sub}>다시 쓰고 싶은 항목만 가져올 수 있어요</p>

        <div
          className={styles.dates}
          role="radiogroup"
          aria-label="불러올 날짜"
        >
          {dateRecords.map((item) => {
            const shortDate = item.date.slice(5).replace("-", "/");
            const isSelected = selectedRecord?.date === item.date;

            return (
              <button
                key={item.date}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setSelectedDate(item.date)}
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
            aria-checked={pickRoutine && hasRoutine}
            aria-disabled={!hasRoutine}
            className={styles.opt}
            onClick={() => hasRoutine && setPickRoutine((prev) => !prev)}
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
                {hasRoutine
                  ? `아침 ${amSteps.length}단계 · 저녁 ${pmSteps.length}단계`
                  : "기록된 루트 없음"}
              </small>
            </span>
          </button>

          <button
            type="button"
            role="checkbox"
            aria-checked={pickMeals && hasMeals}
            aria-disabled={!hasMeals}
            className={styles.opt}
            onClick={() => hasMeals && setPickMeals((prev) => !prev)}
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
              <small>{hasMeals ? mealSummary : "기록된 식단 없음"}</small>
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
          aria-disabled={!canSubmit}
          onClick={handleConfirm}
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
