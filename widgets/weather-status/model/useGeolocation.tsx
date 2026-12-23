import { useState, useEffect } from "react";

export interface Coords {
  lat: number;
  lon: number;
}

// 1. 브라우저 지원 여부를 판단하는 헬퍼 함수
const isGeolocationSupported = () =>
  typeof window !== "undefined" && "geolocation" in navigator;

export function useGeolocation(timeout = 10000) {
  const [coords, setCoords] = useState<Coords | null>(null);

  // 2. 지원하지 않는 환경이라면 처음부터 ready 상태를 true로 초기화
  const [isLocationReady, setIsLocationReady] = useState(
    () => !isGeolocationSupported(),
  );

  useEffect(() => {
    // 3. 지원하지 않으면 setState 없이 조기 종료
    if (!isGeolocationSupported()) {
      return;
    }

    let isMounted = true; // 언마운트 후 상태 업데이트 방지용 플래그

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (!isMounted) return;
        setCoords({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        });
        setIsLocationReady(true);
      },
      (err) => {
        if (!isMounted) return;
        console.warn("위치 권한 거부 또는 실패, 기본 위치로 조회합니다.", err);
        setIsLocationReady(true);
      },
      { timeout },
    );

    return () => {
      isMounted = false;
    };
  }, [timeout]);

  const isLocating = !isLocationReady;

  return {
    coords,
    isLocationReady,
    isLocating,
  };
}
