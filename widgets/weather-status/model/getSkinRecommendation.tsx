// 인터페이스 타입 정의가 필요하다면 함께 분리합니다.
export interface SkinRecommendation {
  title: string;
  desc: string;
}

/**
 * 습도와 자외선 지수에 따라 사용자에게 맞는 피부 관리 팁을 반환합니다.
 * @param hum - 습도 (%)
 * @param uv - 자외선 지수
 */
export function getSkinRecommendation(
  hum: number,
  uv: number,
): SkinRecommendation {
  if (uv >= 3) {
    return {
      title: "자외선이 강해요",
      desc: "외출 전 썬크림을 꼼꼼히 발라 피부를 보호해 주세요.",
    };
  }
  if (hum <= 40) {
    return {
      title: "피부가 건조해요",
      desc: "수분 크림을 두껍게 발라 피부 장벽을 케어해 보세요.",
    };
  }
  if (hum >= 70) {
    return {
      title: "습도가 높아 끈적여요",
      desc: "가벼운 수분 젤을 사용하여 산뜻하게 케어하세요.",
    };
  }
  return {
    title: "피부 밸런스가 좋은 날이에요",
    desc: "흐려도 자외선은 있어요. 선크림은 꼭 발라요.",
  };
}
