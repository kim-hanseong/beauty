import { NextResponse } from "next/server";

// 📌 위경도를 기상청 격자 좌표(NX, NY)로 변환하는 함수 (Lambert Conformal Conic)
function dfs_xy_conv(vLat: number, vLon: number) {
  const RE = 6371.137; // 지구 반경(km)
  const GRID = 5.0; // 격자 간격(km)
  const SLAT1 = 30.0; // 투영 위도 1
  const SLAT2 = 60.0; // 투영 위도 2
  const OLON = 126.0; // 기준점 경도(deg)
  const OLAT = 38.0; // 기준점 위도(deg)
  const XO = 43; // 기준점 X좌표(GRID)
  const YO = 136; // 기준점 Y좌표(GRID)

  const DEGRAD = Math.PI / 180.0;
  const re = RE / GRID;
  const slat1 = SLAT1 * DEGRAD;
  const slat2 = SLAT2 * DEGRAD;
  const olon = OLON * DEGRAD;
  const olat = OLAT * DEGRAD;

  let sn =
    Math.tan(Math.PI * 0.25 + slat2 * 0.5) /
    Math.tan(Math.PI * 0.25 + slat1 * 0.5);
  sn = Math.log(Math.cos(slat1) / Math.cos(slat2)) / Math.log(sn);
  let sf = Math.tan(Math.PI * 0.25 + slat1 * 0.5);
  sf = (Math.pow(sf, sn) * Math.cos(slat1)) / sn;
  let ro = Math.tan(Math.PI * 0.25 + olat * 0.5);
  ro = (re * sf) / Math.pow(ro, sn);

  let ra = Math.tan(Math.PI * 0.25 + vLat * DEGRAD * 0.5);
  ra = (re * sf) / Math.pow(ra, sn);
  let theta = vLon * DEGRAD - olon;
  if (theta > Math.PI) theta -= 2.0 * Math.PI;
  if (theta < -Math.PI) theta += 2.0 * Math.PI;
  theta *= sn;

  const x = Math.floor(ra * Math.sin(theta) + XO + 0.5);
  const y = Math.floor(ro - ra * Math.cos(theta) + YO + 0.5);
  return { nx: String(x), ny: String(y) };
}

export async function GET(request: Request) {
  // 💡 환경 변수명 명시적 반영 (process.env.POTAL_API_KEY)
  const serviceKey = process.env.POTAL_API_KEY;
  if (!serviceKey) {
    return NextResponse.json(
      { error: "서버 설정 오류 (POTAL_API_KEY 누락)" },
      { status: 500 },
    );
  }

  // 1. 클라이언트가 보낸 위도/경도 파라미터 추출 (기본값: 시흥시청 위경도)
  const { searchParams } = new URL(request.url);
  const lat = parseFloat(searchParams.get("lat") || "37.3800");
  const lon = parseFloat(searchParams.get("lon") || "126.8020");

  // 2. Nominatim API를 이용해 위경도를 실제 지역 이름(주소)으로 변환
  let regionName = "시흥시";
  try {
    const geoRes = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10&accept-language=ko`,
      { headers: { "User-Agent": "NextjsWeatherApp" } },
    );
    const geoData = await geoRes.json();
    if (geoData && geoData.address) {
      regionName =
        geoData.address.city ||
        geoData.address.county ||
        geoData.address.borough ||
        "현재 위치";
    }
  } catch (e) {
    console.warn("주소 변환 실패, 기본 이름 사용", e);
  }

  // 3. 위경도를 기상청 격자 좌표로 변환
  const { nx, ny } = dfs_xy_conv(lat, lon);

  // 4. 현재 시간 기준 발표 시각 계산 (연산자 복구 완료)
  const now = new Date();
  const kstDate = new Date(now.getTime() + 9 * 60 * 60 * 1000); // UTC -> KST 변환
  const hours = kstDate.getUTCHours();
  const minutes = kstDate.getUTCMinutes();
  const currentTotalMins = hours * 60 + minutes;

  let targetDate = `${kstDate.getUTCFullYear()}${String(kstDate.getUTCMonth() + 1).padStart(2, "0")}${String(kstDate.getUTCDate()).padStart(2, "0")}`;
  let targetHour = "2300";

  const timeList = [
    { str: "0200", min: 2 * 60 + 10 },
    { str: "0500", min: 5 * 60 + 10 },
    { str: "0800", min: 8 * 60 + 10 },
    { str: "1100", min: 11 * 60 + 10 },
    { str: "1400", min: 14 * 60 + 10 },
    { str: "1700", min: 17 * 60 + 10 },
    { str: "2000", min: 20 * 60 + 10 },
    { str: "2300", min: 23 * 60 + 10 },
  ];

  if (currentTotalMins < timeList[0].min) {
    kstDate.setDate(kstDate.getDate() - 1);
    targetDate = `${kstDate.getUTCFullYear()}${String(kstDate.getUTCMonth() + 1).padStart(2, "0")}${String(kstDate.getUTCDate()).padStart(2, "0")}`;
    targetHour = "2300";
  } else {
    for (let i = timeList.length - 1; i >= 0; i--) {
      if (currentTotalMins >= timeList[i].min) {
        targetHour = timeList[i].str;
        break;
      }
    }
  }

  // 5. 기상청 단기예보 API 호출
  const url =
    "https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/getVilageFcst";
  const requestUrl = `${url}?serviceKey=${encodeURIComponent(serviceKey)}&pageNo=1&numOfRows=1000&dataType=JSON&base_date=${targetDate}&base_time=${targetHour}&nx=${nx}&ny=${ny}`;

  try {
    const res = await fetch(requestUrl, {
      next: { revalidate: 3600 }, // 1시간 캐싱
    });

    const responseText = await res.text();
    if (!res.ok) {
      return NextResponse.json(
        { error: "기상청 API 응답 오류", details: responseText },
        { status: res.status },
      );
    }

    const data = JSON.parse(responseText);

    // 기상청 내부 에러 코드 체크
    if (
      data?.response?.header?.resultCode &&
      data.response.header.resultCode !== "00"
    ) {
      throw new Error(
        `기상청 거부 [${data.response.header.resultCode}]: ${data.response.header.resultMsg}`,
      );
    }

    // 6. 지역 이름과 날씨 데이터를 함께 클라이언트로 반환
    return NextResponse.json({
      regionName,
      weatherData: data,
    });
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : "알 수 없는 오류";
    return NextResponse.json(
      { error: "날씨 조회 실패", details: errorMessage },
      { status: 500 },
    );
  }
}
