export function getCelestialLayout(date: Date) {
  const hours = date.getHours() + date.getMinutes() / 60;
  // 18시(오후 6시)부터 다음 날 6시 전까지를 저녁/밤(달)으로 간주
  const isNight = hours >= 18 || hours < 6;

  if (!isNight) {
    // 낮 시간대: 06:00 ~ 18:00 (12시간)
    const progress = Math.min(Math.max((hours - 6) / 12, 0), 1);
    const leftPercent = 12 + progress * 66; // 12% -> 78%
    // 중간(0.5)일 때 위로 솟구치는 아치형 높이
    const arc = Math.sin(progress * Math.PI);
    const topPx = 42 - arc * 32; // 42px -> 10px -> 42px

    return {
      isNight: false,
      left: `${leftPercent}%`,
      top: `${topPx}px`,
    };
  }

  // 저녁/밤 시간대: 18:00 ~ 06:00 (자정 넘김 처리)
  const nightHours = hours >= 18 ? hours - 18 : hours + 6;
  const progress = Math.min(Math.max(nightHours / 12, 0), 1);
  const leftPercent = 14 + progress * 62; // 14% -> 76%
  const arc = Math.sin(progress * Math.PI);
  const topPx = 44 - arc * 26; // 44px -> 18px -> 44px

  return {
    isNight: true,
    left: `${leftPercent}%`,
    top: `${topPx}px`,
  };
}
