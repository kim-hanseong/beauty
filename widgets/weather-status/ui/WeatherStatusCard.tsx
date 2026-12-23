"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { CSSProperties } from "react";
import styles from "./WeatherStates.module.css";
import { useWeatherQuery } from "../model/useWeatherQuery";
import { getSkinRecommendation } from "../model/getSkinRecommendation";
import { useGeolocation } from "../model/useGeolocation";
import { getCelestialLayout } from "../model/getCelestialLayout";
import Character, { type Emotion } from "@/features/charactor/ui/Character";

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

/* ---------------- 문장 생성 함수 ---------------- */

interface WeatherStatusCardProps {
  temperature?: number;
  feelsLike?: number;
  skyCondition?: string;
  humidity?: number;
  uvIndex?: number;
  airQualityLabel?: string;
  emotion?: Emotion;
}

export const WeatherStatusCard = ({
  temperature = 12,
  feelsLike,
  skyCondition = "sunny",
  humidity = 12,
  uvIndex = 3,
  airQualityLabel = "보통",
  emotion = "neutral",
}: WeatherStatusCardProps) => {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot,
  );

  const { coords } = useGeolocation();
  const { weatherData, isWeatherLoading } = useWeatherQuery(coords);

  const recommendation = getSkinRecommendation(humidity, uvIndex);
  const recommendationTitle = recommendation?.title ?? "오늘의 피부 케어";
  const recommendationDesc = recommendation?.desc;

  const isSunny =
    skyCondition.includes("맑음") || skyCondition === "sunny" || uvIndex >= 3;

  const celestial = isClient
    ? getCelestialLayout(new Date())
    : { isNight: false, left: "auto", top: "24px" };

  const regionLabel = !isClient
    ? "위치 확인 중..."
    : (weatherData?.regionName ??
      (isWeatherLoading ? "로딩 중..." : "위치 정보 없음"));

  const displayTemp =
    typeof weatherData?.temperature === "number"
      ? weatherData.temperature
      : temperature;

  const displayHumidity =
    typeof weatherData?.humidity === "number" ? weatherData.humidity : humidity;

  const displayFeelsLike =
    typeof feelsLike === "number" ? feelsLike : Math.max(displayTemp - 2, 0);

  const storyLines = useMemo(
    () =>
      buildStoryLines({
        regionLabel,
        isNight: celestial.isNight,
        temperature: displayTemp,
        humidity: displayHumidity,
        recommendationTitle: recommendation?.title,
        recommendationDesc,
      }),
    [
      regionLabel,
      celestial.isNight,
      displayTemp,
      displayHumidity,
      recommendation?.title,
      recommendationDesc,
    ],
  );

  const [activeStep, setActiveStep] = useState(2);

  const handleAdvanceStep = () => {
    setActiveStep((prev) => (prev + 1) % storyLines.length);
  };

  const cardClassName = `${styles.scene} ${
    isSunny ? styles.sunny : styles.cloudy
  } ${celestial.isNight ? styles.night : styles.day}`;

  return (
    <section
      className={cardClassName}
      aria-label={isSunny ? "화창한 날" : "구름 낀 날"}
    >
      <div className={styles.topRow}>
        <WeatherHeader
          regionLabel={regionLabel}
          temperature={displayTemp}
          feelsLike={displayFeelsLike}
          humidity={displayHumidity}
          airQualityLabel={airQualityLabel}
          recommendationTitle={recommendationTitle}
        />

        <WeatherArt
          isNight={celestial.isNight}
          isSunny={isSunny}
          celestialTop={celestial.top}
          celestialLeft={celestial.left}
        />
      </div>
      <WeatherStorySection
        storyLines={storyLines}
        activeStep={activeStep}
        emotion={emotion}
        onAdvance={handleAdvanceStep}
      />
    </section>
  );
};

interface BuildStoryLinesParams {
  regionLabel: string;
  isNight: boolean;
  temperature: number;
  humidity: number;
  recommendationTitle?: string;
  recommendationDesc?: string;
}

function buildStoryLines({
  regionLabel,
  isNight,
  temperature,
  humidity,
  recommendationTitle,
  recommendationDesc,
}: BuildStoryLinesParams): string[] {
  const shortRegion =
    regionLabel.replace(/(특별시|광역시|특별자치시|도|시|군|구)$/g, "") ||
    regionLabel;

  const tempLine = isNight
    ? `${shortRegion}은 지금 ${temperature}도, 밤공기가 쌀쌀해요.`
    : `${shortRegion}은 지금 ${temperature}도, 기온 변화를 살펴보세요.`;

  const humidityLine =
    humidity <= 40
      ? "공기가 건조해서 피부가 당길 수 있어요."
      : humidity >= 70
        ? "습도가 높은 편이라 피부가 번들거릴 수 있어요."
        : "습도가 비교적 무난한 편이에요.";

  return [
    tempLine,
    humidityLine,
    recommendationDesc || "수분과 자외선 차단에 신경 써 주세요.",
    recommendationTitle
      ? `오늘 포인트: ${recommendationTitle}.`
      : "오늘도 피부를 가볍게 케어해 보세요.",
  ];
}

/* ---------------- Header ---------------- */

interface WeatherHeaderProps {
  regionLabel: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  airQualityLabel: string;
  recommendationTitle: string;
}

function WeatherHeader({
  regionLabel,
  temperature,
  feelsLike,
  humidity,
  airQualityLabel,
  recommendationTitle,
}: WeatherHeaderProps) {
  return (
    <div className={styles.weatherLeft}>
      <p className={styles.regionText}>{regionLabel}</p>
      <div className={styles.temperature}>{temperature}°</div>
      <div className={styles.recommendTitle}>{recommendationTitle}</div>

      <div className={styles.metaChips}>
        <span className={styles.metaChip}>
          체감 <b>{feelsLike}°</b>
        </span>
        <span className={styles.metaChip}>
          습도 <b>{humidity}%</b>
        </span>
        <span className={styles.metaChip}>
          미세먼지 <b>{airQualityLabel}</b>
        </span>
      </div>
    </div>
  );
}

/* ---------------- Art ---------------- */

interface WeatherArtProps {
  isNight: boolean;
  isSunny: boolean;
  celestialTop: CSSProperties["top"];
  celestialLeft: CSSProperties["left"];
}

function WeatherArt({
  isNight,
  isSunny,
  celestialTop,
  celestialLeft,
}: WeatherArtProps) {
  return (
    <div className={styles.art}>
      <div
        className={styles.celestial}
        style={{ top: celestialTop, left: celestialLeft }}
      >
        {isNight ? (
          <svg viewBox="0 0 110 100" aria-hidden="true">
            <circle cx="24" cy="24" r="2.2" fill="#ffe680" opacity="0.85" />
            <circle cx="16" cy="58" r="1.8" fill="#ffe680" opacity="0.65" />
            <path
              d="M72 18a32 32 0 1 0 24 54 27 27 0 1 1-24-54Z"
              fill="#ffe373"
            />
          </svg>
        ) : (
          <svg viewBox="0 0 110 100" aria-hidden="true">
            <circle cx="62" cy="48" r="28" fill="#f6c453" />
          </svg>
        )}
      </div>

      {!isSunny && !isNight && (
        <svg className={styles.cloud} viewBox="0 0 160 90" aria-hidden="true">
          <g fill="rgba(255,255,255,0.88)">
            <circle cx="52" cy="52" r="20" />
            <circle cx="78" cy="42" r="26" />
            <circle cx="104" cy="54" r="18" />
            <rect x="34" y="54" width="88" height="18" rx="9" />
          </g>
        </svg>
      )}
    </div>
  );
}

/* ---------------- StorySection ---------------- */

interface WeatherStorySectionProps {
  storyLines: string[];
  activeStep: number;
  emotion: Emotion;
  onAdvance: () => void;
  autoAdvanceMs?: number; // 기본 10000ms (10초)
}

function WeatherStorySection({
  storyLines,
  activeStep,
  emotion,
  onAdvance,
  autoAdvanceMs = 10000,
}: WeatherStorySectionProps) {
  const totalSteps = storyLines.length;

  useEffect(() => {
    if (totalSteps <= 1) return;

    const timer = window.setTimeout(() => {
      onAdvance();
    }, autoAdvanceMs);

    return () => window.clearTimeout(timer);
  }, [activeStep, totalSteps, onAdvance, autoAdvanceMs]);

  return (
    <div className={styles.storySection}>
      <div className={styles.storyHeader}>
        <span className={styles.storyTitle}>오늘의 한마디</span>
        <button
          type="button"
          className={styles.storyCounter}
          onClick={onAdvance}
          aria-label="다음 한마디 보기"
        >
          {activeStep + 1} / {totalSteps}
        </button>
      </div>

      <div className={styles.progressTrack} aria-hidden="true">
        {storyLines.map((_, idx) => {
          const isCompleted = idx < activeStep;
          const isCurrent = idx === activeStep;

          return (
            <span
              key={idx}
              className={`${styles.progressSeg} ${
                isCompleted ? styles.progressSegDone : ""
              }`}
            >
              {isCurrent && (
                <i
                  key={`${activeStep}-${autoAdvanceMs}`}
                  className={styles.progressFill}
                  style={{ animationDuration: `${autoAdvanceMs}ms` }}
                />
              )}
            </span>
          );
        })}
      </div>

      <div className={styles.dialogueArea}>
        <div className={styles.characterDock} aria-hidden="true">
          <Character emotion={emotion} size={112} />
        </div>

        <div className={styles.linesCol} aria-live="polite">
          {storyLines.map((line, idx) => (
            <div
              key={idx}
              className={`${styles.lineBubble} ${
                idx === activeStep
                  ? styles.lineBubbleFocused
                  : styles.lineBubbleDim
              }`}
            >
              {line}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
/* ---------------- Composition Root ---------------- */
