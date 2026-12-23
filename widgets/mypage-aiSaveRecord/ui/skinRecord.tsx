"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import styles from "./skinRecord.module.css";
import { DateState } from "@/shared/type/date";
import { useModalStack } from "@/app/provider/modal-context";
import { MODAL_KEYS } from "@/shared/lib/modalkeys";
import { SkinRecordData } from "@/entities/skin-record/model";
import { SkinCalendar } from "@/widgets/mypage-skinRecord/ui/modal/skinCalendar";
import ReportCard from "./card";
import { useMonthSavedSkinRecordsQuery } from "../model/useSaveAiRecord";
import { EmptyMonthState } from "@/widgets/mypage-skinRecord/ui/emptyMonth";
import { Emotion } from "@/features/charactor/ui/Character";
import { Off } from "@/shared/ui/character/q";
import ArchiveMonthSwitchingView, {
  ArchiveReportPreview,
} from "./ArchiveMonthSwitchingView";
import ArchiveMonthSwitchErrorView from "./ArchiveMonthSwitchErrorView";
import { normalizeEmotion } from "@/shared/lib/emotion/normalizeEmotion";

// ==========================================
// 1. 타입 정의
// ==========================================

interface ArchiveRecordsTabProps {
  /** 선택된 리포트 레코드를 상위로 전달할 때 사용하는 콜백 */
  onSelectRecord?: (record: SkinRecordData) => void;
}

// ==========================================
// 2. 데이터 파싱·변환 헬퍼 함수
// ==========================================

/** headline 문자열/객체에서 화면용 한 줄 제목을 추출하고, 없으면 기본 문구를 반환 */
const extractHeadlineText = (headline: unknown): string => {
  if (typeof headline === "string" && headline.trim()) {
    return headline.trim();
  }
  if (headline && typeof headline === "object" && "text" in headline) {
    const text = (headline as { text?: unknown }).text;
    if (typeof text === "string" && text.trim()) {
      return text.trim();
    }
  }
  return "이번주 리포트를 알아볼까요 ?";
};

/** 레코드에서 주차 번호(1, 2, 3...)를 추출하며, 없으면 정렬 시 뒤로 가도록 최댓값 반환 */
const extractWeekNumber = (item: unknown): number => {
  if (!item || typeof item !== "object") return Number.MAX_SAFE_INTEGER;
  const rec = item as Record<string, unknown>;
  const rawWeek = rec.week ?? rec.weekNumber ?? rec.weekOfMonth;

  if (typeof rawWeek === "number" && Number.isFinite(rawWeek)) {
    return rawWeek;
  }
  if (typeof rawWeek === "string") {
    const matched = rawWeek.match(/\d+/);
    if (matched) return Number(matched[0]);
  }
  return Number.MAX_SAFE_INTEGER;
};

/** 저장된 리포트 배열을 월 전환/에러 뷰에서 쓰는 미리보기 카드 형태로 변환 */
const toSwitchingItems = (records: unknown): ArchiveReportPreview[] => {
  if (!Array.isArray(records)) return [];

  return records.map((raw, idx) => {
    const rec =
      raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
    const weekNum = extractWeekNumber(rec);
    const badge =
      typeof rec.badge === "string" && rec.badge.trim()
        ? rec.badge
        : Number.isFinite(weekNum) && weekNum !== Number.MAX_SAFE_INTEGER
          ? `${weekNum}주차 리포트`
          : "리포트";

    return {
      id: String(rec.id ?? idx),
      badge,
      progressText:
        typeof rec.progressText === "string" ? rec.progressText : "",
      title: extractHeadlineText(rec.headline ?? rec.title),
      metrics: Array.isArray(rec.metrics)
        ? (rec.metrics as { label: string; value: string }[])
        : [],
      footerText:
        typeof rec.footerText === "string" ? rec.footerText : "상세 보기",
    };
  });
};

// ==========================================
// 3. 메인 컴포넌트
// ==========================================

export const AiRecord: React.FC<ArchiveRecordsTabProps> = () => {
  // 3-1. 모달 및 기준 날짜 상태
  const { openModal, closeModal } = useModalStack();
  const [dateState, setDateState] = useState<DateState>(() => {
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      selectedDay: now.getDate(),
    };
  });
  const { year, month } = dateState;

  // 마지막으로 정상 조회에 성공한 연/월 (월 전환 실패 시 폴백 표시용)
  const [fallback, setFallback] = useState<{ year: number; month: number }>(
    () => {
      const now = new Date();
      return { year: now.getFullYear(), month: now.getMonth() + 1 };
    },
  );

  // 3-2. 서버 쿼리 조회
  const {
    data: savedRecords,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useMonthSavedSkinRecordsQuery(year, month);

  // 3-3. 초기 로딩 최소 노출 타이머 상태
  const [showInitialLoading, setShowInitialLoading] = useState(false);

  useEffect(() => {
    if (!isLoading) return;
    setShowInitialLoading(true);
  }, [isLoading]);

  useEffect(() => {
    if (isLoading || !showInitialLoading) return;
    const timer = window.setTimeout(() => {
      setShowInitialLoading(false);
    }, 450); // 최소 노출 시간
    return () => window.clearTimeout(timer);
  }, [isLoading, showInitialLoading]);

  // 3-4. 파생 데이터 (주차 정렬, 전환용 아이템, 전환 중 여부)
  const orderedRecords = useMemo(() => {
    if (!Array.isArray(savedRecords)) return [];
    return [...savedRecords].sort(
      (a, b) => extractWeekNumber(a) - extractWeekNumber(b),
    );
  }, [savedRecords]);

  const recordsLength = orderedRecords.length;

  const switchingItems = useMemo(
    () => toSwitchingItems(orderedRecords),
    [orderedRecords],
  );

  const isSwitchingMonth = isFetching && switchingItems.length > 0;

  // 3-5. 진입 애니메이션 키 및 캐릭터/카드 인터랙션 상태
  const [animKey, setAnimKey] = useState(0);
  const [ping, setPing] = useState(0);
  const [text, setText] = useState("제목이 없어요");
  const [startEmotion, setStartEmotion] = useState<Emotion>("neutral");
  const [endEmotion, setEndEmotion] = useState<Emotion>("neutral");
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [isDrop, setIsDrop] = useState(false);

  // 조회 성공 시 폴백 기준 월을 현재 연/월로 갱신
  useEffect(() => {
    if (!isError && Array.isArray(savedRecords) && savedRecords.length > 0) {
      setFallback({ year, month });
    }
  }, [isError, savedRecords, year, month]);

  // 레코드 수나 연/월이 바뀔 때 카드 스태거 애니메이션 재실행
  useEffect(() => {
    if (recordsLength > 0) {
      setAnimKey((n) => n + 1);
    }
  }, [recordsLength, year, month]);

  // 3-6. 이벤트 핸들러
  const handleCardClick = useCallback((item: unknown) => {
    const record =
      item && typeof item === "object"
        ? (item as Record<string, unknown>)
        : null;
    const headline =
      record?.headline && typeof record.headline === "object"
        ? (record.headline as Record<string, unknown>)
        : null;

    setText(extractHeadlineText(record?.headline));
    setStartEmotion(
      normalizeEmotion(
        headline?.startEmotion ?? record?.startEmotion,
        "neutral",
      ),
    );
    setEndEmotion(
      normalizeEmotion(headline?.endEmotion ?? record?.endEmotion, "joy"),
    );
    setPing((n) => n + 1);
  }, []);

  const handleDayClick = useCallback(() => {
    openModal(
      MODAL_KEYS.MYPAGE_SKIN_RECORD_CALENDAR,
      <SkinCalendar
        dateState={dateState}
        setDateState={setDateState}
        close={closeModal}
      />,
    );
  }, [openModal, closeModal, dateState]);

  // 3-7. 조기 반환 (이전 데이터가 있는 상태에서 월 전환 실패 시 배너형 에러 뷰)
  if (isError && switchingItems.length > 0) {
    return (
      <ArchiveMonthSwitchErrorView
        currentMonthLabel={`${fallback.year}년 ${fallback.month}월`}
        failedMonthShortLabel={`${month}월`}
        fallbackMonthShortLabel={`${fallback.month}월`}
        items={switchingItems}
        isRetrying={isFetching}
        onRetry={() => {
          void refetch();
        }}
        onClickMonth={handleDayClick}
      />
    );
  }

  // 3-8. 메인 렌더링
  return (
    <section className={styles.wrap} aria-label="기록 목록">
      {/* 상단 연/월 선택 버튼 */}
      <div className={styles.flewWrap}>
        <button
          type="button"
          className={styles.dateBtn}
          onClick={handleDayClick}
        >
          {year}년{month}월
          <svg
            className={styles.chevron}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
      </div>

      {/* 캐릭터 브리핑 말풍선 */}
      <Off
        dropDown={isDrop}
        trigger={ping}
        startEmotion={startEmotion}
        endEmotion={endEmotion}
        emotionDelay={1850}
        cycleInterval={1550}
        duration={2600}
        direction="up"
        message={text}
      />

      {/* 월 전환 중 오버레이 뷰 vs 일반 목록/빈 상태 */}
      {isSwitchingMonth ? (
        <ArchiveMonthSwitchingView
          title="보관소"
          targetMonthLabel={`${year}년 ${month}월`}
          items={switchingItems}
          onClickMonth={handleDayClick}
        />
      ) : recordsLength === 0 ? (
        <EmptyMonthState monthLabel={month} />
      ) : (
        orderedRecords.map((item, idx) => {
          const cardKey = String(item.id ?? idx);
          const reverseOrder = Math.max(0, recordsLength - 1 - idx);
          const staggerIndex = Math.min(reverseOrder, 6);

          return (
            <div
              key={`${cardKey}-${animKey}`}
              className={styles.listWrap}
              onClick={() => handleCardClick(item)}
            >
              <div
                style={{ animationDelay: `${staggerIndex * 70}ms` }}
                className={styles.recEnter}
              >
                <ReportCard
                  report={item}
                  isActive={activeKey === cardKey}
                  onActivate={() => setActiveKey(cardKey)}
                  onDrop={setIsDrop}
                />
              </div>
            </div>
          );
        })
      )}
    </section>
  );
};
