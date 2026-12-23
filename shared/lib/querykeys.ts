export const queryKeys = {
  // 최상위 루트
  all: ["skinApp"] as const,

  // --- 1. 날씨 관련 키 ---
  weather: {
    all: () => [...queryKeys.all, "weather"] as const,
    // 위도, 경도가 바뀔 때마다 캐시를 분리하기 위해 인자로 포함
    current: (lat?: number, lon?: number) =>
      [...queryKeys.weather.all(), lat, lon] as const,
  },

  // --- 2. 스킨케어 기록 관련 키 ---
  skin: {
    all: () => [...queryKeys.all, "skin"] as const,

    // 월별 캘린더 기록 (예: 2026년 11월)
    monthly: (year: number, month: number) =>
      [...queryKeys.skin.all(), "monthly", year, month] as const,

    // 주간 기록 (그래프용 등)
    weekly: (year: number, month: number, week: string) =>
      [...queryKeys.skin.all(), "weekly", year, month, week] as const,

    // 특정 날짜의 상세 일일 기록 (오늘 세안 정보 및 루틴 데이터 등)
    daily: (dateStr: string) =>
      [...queryKeys.skin.all(), "daily", dateStr] as const,
    // 오늘 기록한 데이터
    record: () => [...queryKeys.skin.all(), "record"] as const,
    // 세안 루틴 검색 or 추가 or 삭제
    routine: () => [...queryKeys.skin.all(), "routine"] as const,
    // 저장된 피부 평가 기록 (month)
    saveRecord: (year: number, month: number) =>
      [...queryKeys.skin.all(), "saveRecord", year, month] as const,
    // 최근 피부 평가 기록
    recentRecord: () => [...queryKeys.skin.all(), "recentRecord"] as const,
    // 저장된 피부 평가 기록
    prevRecord: () => [...queryKeys.skin.all(), "prevRecord"] as const,
    // 화장품 정보
    skinProduct: (query: string) =>
      [...queryKeys.skin.all(), "skinProduct", query] as const,
    // 화장품 성분 추천
    skinRecommend: (query: string[] | string) =>
      [...queryKeys.skin.all(), "skinRecommend", query] as const,
    user: () => [...queryKeys.skin.all(), "userData"] as const,
    // 화장품 사용
    useing: () => [...queryKeys.skin.all(), "useing"] as const,
    skinCare: () => [...queryKeys.skin.all(), "skinCare"] as const,
  },

  // --- 3. 유저 프로필 관련 키 ---
  user: {
    all: () => [...queryKeys.all, "user"] as const,
    profile: () => [...queryKeys.user.all(), "profile"] as const,
    mypageskinRecord: (year: number, month: number) =>
      [
        ...queryKeys.user.all(),
        "skin-month-records-infinite",
        year,
        month,
      ] as const,
  },
} as const;
