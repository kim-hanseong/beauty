// 📌 1. 기상청 API 단일 예보 아이템 타입
export interface WeatherItem {
  baseDate: string;
  baseTime: string;
  category: string; // 예: "TMP"(기온), "REH"(습도), "SKY"(하늘상태) 등
  fcstDate: string; // 예: "20261102"
  fcstTime: string; // 예: "1600"
  fcstValue: string; // 예: "15"
  nx: number;
  ny: number;
}

// 📌 2. 기상청 API 전체 응답 구조 타입
export interface WeatherApiResponse {
  response: {
    header: {
      resultCode: string;
      resultMsg: string;
    };
    body?: {
      dataType: string;
      items: {
        item: WeatherItem[];
      };
      pageNo: number;
      numOfRows: number;
      totalCount: number;
    };
  };
}

// 📌 3. 파싱 및 가공된 결과 객체 타입 (동적 카테고리 프로퍼티 지원)
export interface ParsedWeatherForecast {
  fcstDate: string;
  fcstTime: string;
  [category: string]: string;
}

/**
 * 기상청 응답(WeatherApiResponse)을 받아 현재 시간~2시간 뒤의 데이터를 날짜/시간별로 그룹화하여 반환합니다.
 */

export function parseWeatherForecast(
  apiResponse: WeatherApiResponse,
): ParsedWeatherForecast[] {
  // 1. API 데이터 추출
  const items = apiResponse?.response?.body?.items?.item ?? [];

  console.log("API RESPONSE:", apiResponse);
  console.log("API ITEMS:", items);

  if (!items.length) {
    console.warn("API 데이터 접근 실패");
    return [];
  }

  // 2. 날짜와 시간별 데이터 그룹화
  const groupedData: Record<string, ParsedWeatherForecast> = {};

  items.forEach((item) => {
    const key = `${item.fcstDate}_${item.fcstTime}`;

    if (!groupedData[key]) {
      groupedData[key] = {
        fcstDate: item.fcstDate,
        fcstTime: item.fcstTime,
      };
    }

    groupedData[key][item.category] = item.fcstValue;
  });

  const allList = Object.values(groupedData);

  // 3. KST 현재 시간 계산
  const now = new Date();

  const kstNow = new Date(
    now.toLocaleString("en-US", {
      timeZone: "Asia/Seoul",
    }),
  );

  // 4. 현재 시간 이후 3시간 생성
  const targetSet = new Set<string>();

  for (let i = 1; i <= 3; i++) {
    const target = new Date(kstNow.getTime());
    target.setHours(target.getHours() + i);

    const year = target.getFullYear();
    const month = String(target.getMonth() + 1).padStart(2, "0");
    const day = String(target.getDate()).padStart(2, "0");
    const hour = String(target.getHours()).padStart(2, "0");

    targetSet.add(`${year}${month}${day}_${hour}00`);
  }

  // 5. 예보 시간 필터링
  const filteredList = allList.filter((item) =>
    targetSet.has(`${item.fcstDate}_${item.fcstTime}`),
  );

  // 6. 디버깅
  console.log("전체 데이터 개수:", items.length);
  console.log("그룹화 데이터 개수:", allList.length);
  console.log("현재 KST:", kstNow.toString());
  console.log("검색 대상 시간:", [...targetSet]);
  console.log(
    "API에 존재하는 예보 시간:",
    allList.slice(0, 15).map((item) => `${item.fcstDate}_${item.fcstTime}`),
  );
  console.log("최종 필터링 결과:", filteredList);

  return filteredList;
}
