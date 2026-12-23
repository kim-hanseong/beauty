// entities/weather/model/useWeatherQuery.ts
import { useSyncExternalStore, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/shared/lib/querykeys";
import { STORAGE_KEYS } from "@/shared/lib/storageKeys";

export interface Coords {
  lat?: number;
  lon?: number;
}

export interface WeatherForecastItem {
  category?: string;
  fcstDate?: string;
  fcstTime?: string;
  fcstValue?: string;
  [key: string]: unknown;
}

export interface Weather {
  regionName?: string;
  temperature?: number;
  skyCondition?: string;
  humidity?: number;
  uvIndex?: number;
  weatherData?: WeatherForecastItem[] | Record<string, unknown>;
  [key: string]: unknown;
}

async function fetchWeather(lat?: number, lon?: number): Promise<Weather> {
  const query = lat != null && lon != null ? `?lat=${lat}&lon=${lon}` : "";
  const res = await fetch(`/api/weather${query}`);
  if (!res.ok) throw new Error("날씨 정보를 불러오지 못했습니다.");
  return res.json();
}

const KEY = STORAGE_KEYS.STORAGE_WEATHER_KEY;

const subscribe = (cb: () => void) => {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};

const getSnapshot = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

const getServerSnapshot = () => null;

export function useWeatherQuery(coords?: Coords | null) {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const cachedData = useMemo<Weather | null>(() => {
    try {
      return raw ? (JSON.parse(raw) as Weather) : null;
    } catch {
      return null;
    }
  }, [raw]);

  const hasCoords = coords?.lat != null && coords?.lon != null;

  const {
    data: queryData,
    isLoading,
    error,
    refetch,
  } = useQuery<Weather>({
    queryKey: queryKeys.weather.current(coords?.lat, coords?.lon),
    queryFn: async () => {
      // 🧪 에러 UI 테스트용 (확인 끝나면 이 줄만 지우면 됨)
      throw new Error("테스트용 날씨 조회 실패");

      const data = await fetchWeather(coords!.lat!, coords!.lon!);
      try {
        localStorage.setItem(KEY, JSON.stringify(data));
      } catch {
        // 스토리지 용량 초과/프라이빗 모드 무시
      }
      return data;
    },
    enabled: hasCoords,
    staleTime: 5 * 60_000,
    gcTime: 30 * 60_000,
  });

  const weatherData = queryData ?? cachedData;
  // 기존에 캐시된 데이터가 있으면 로딩 중이어도 화면이 비지 않도록 처리
  const isWeatherLoading = (isLoading || !hasCoords) && !weatherData;

  return {
    weatherData,
    isFromCache: !queryData && Boolean(cachedData),
    isWeatherLoading,
    weatherError: error,
    refetchWeather: refetch,
  };
}
