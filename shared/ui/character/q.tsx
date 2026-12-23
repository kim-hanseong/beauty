"use client";

import React, { memo, useEffect, useRef, useState } from "react";
import styles from "./q.module.css";
import { Emotion, EMOTIONS } from "@/features/charactor/ui/Character";
import Character from "./t";

type Direction = "up" | "down" | "left" | "right";

const ANGLE: Record<Direction, number> = {
  up: 0,
  right: 90,
  down: 180,
  left: 270,
};

const VALID_EMOTIONS = new Set<string>(EMOTIONS);

const normalizeEmotion = (
  val: unknown,
  fallback: Emotion = "neutral",
): Emotion => {
  if (typeof val !== "string" || !val) return fallback;
  if (val === "nomal") return "neutral";
  return VALID_EMOTIONS.has(val) ? (val as Emotion) : fallback;
};

export interface OffscreenCharacterProps {
  trigger?: number;
  /** true가 될 때마다 위로 살짝 떴다가 translateY(50%)로 내려감 */
  dropDown?: boolean;
  startEmotion?: Emotion;
  endEmotion?: Emotion;
  direction?: Direction;
  size?: number;
  duration?: number;
  emotionDelay?: number;
  cycleInterval?: number;
  message?: string;
}

export function Off({
  trigger = 0,
  dropDown = false,
  startEmotion = "neutral",
  endEmotion = "joy",
  direction = "up",
  size = 84,
  duration = 2200,
  emotionDelay = 700,
  cycleInterval = 500,
  message = "",
}: OffscreenCharacterProps) {
  const safeStartEmotion = normalizeEmotion(startEmotion, "neutral");
  const safeEndEmotion = normalizeEmotion(endEmotion, "joy");

  const [currentEmotion, setCurrentEmotion] =
    useState<Emotion>(safeStartEmotion);
  const [dropAnimKey] = useState(0);

  const prevTriggerRef = useRef<number>(trigger);

  useEffect(() => {
    const prevTrigger = prevTriggerRef.current;
    prevTriggerRef.current = trigger;

    if (trigger === 0 || trigger === prevTrigger) {
      return;
    }

    let toggleTimer: number | undefined;
    let intervalId: number | undefined;

    setCurrentEmotion(safeStartEmotion);

    if (safeStartEmotion !== safeEndEmotion) {
      toggleTimer = window.setTimeout(() => {
        setCurrentEmotion(safeEndEmotion);

        intervalId = window.setInterval(() => {
          setCurrentEmotion((prev) =>
            prev === safeStartEmotion ? safeEndEmotion : safeStartEmotion,
          );
        }, cycleInterval);
      }, emotionDelay);
    }

    const stopTimer = window.setTimeout(() => {
      if (toggleTimer) window.clearTimeout(toggleTimer);
      if (intervalId) window.clearInterval(intervalId);
    }, duration);

    return () => {
      if (toggleTimer) window.clearTimeout(toggleTimer);
      if (intervalId) window.clearInterval(intervalId);
      window.clearTimeout(stopTimer);
    };
  }, [
    trigger,
    safeStartEmotion,
    safeEndEmotion,
    duration,
    emotionDelay,
    cycleInterval,
  ]);

  return (
    <div className={styles.flexed}>
      <div
        key={dropAnimKey}
        className={`${styles.wrap} ${dropAnimKey > 0 ? styles.dropDown50 : ""}`}
        style={
          {
            ["--angle" as string]: `${ANGLE[direction]}deg`,
          } as React.CSSProperties
        }
      >
        <Character
          emotion={currentEmotion}
          size={size - 12}
          dropDown={dropDown}
        />
      </div>
      <div>
        {(message || dropDown) && (
          <div className={styles.bubble}>
            <span className={styles.tail} aria-hidden />
            <p>{dropDown ? "잠시만 기다려줘" : message}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export const OffscreenCharacter = memo(Off);
export default OffscreenCharacter;
