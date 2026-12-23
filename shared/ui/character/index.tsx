"use client";

import React, { memo, useEffect, useRef, useState } from "react";
import styles from "./index.module.css";
import { Emotion } from "@/features/charactor/ui/Character";
import Character from "./t";

type Direction = "up" | "down" | "left" | "right";

const ANGLE: Record<Direction, number> = {
  up: 0,
  right: 90,
  down: 180,
  left: 270,
};

export interface OffscreenCharacterProps {
  trigger?: number;
  startEmotion?: Emotion;
  endEmotion?: Emotion;
  direction?: Direction;
  size?: number;
  duration?: number;
  emotionDelay?: number;
  cycleInterval?: number;
  message?: string;
}

export function OffscreenCharacterBase({
  trigger = 0,
  startEmotion = "neutral",
  endEmotion = "joy",
  direction = "up",
  size = 84,
  duration = 2200,
  emotionDelay = 700,
  cycleInterval = 500,
  message = "",
}: OffscreenCharacterProps) {
  const [phase, setPhase] = useState<"hidden" | "in" | "out">("hidden");
  const [currentEmotion, setCurrentEmotion] = useState<Emotion>(startEmotion);

  const prevTriggerRef = useRef<number>(trigger);

  useEffect(() => {
    const prevTrigger = prevTriggerRef.current;
    prevTriggerRef.current = trigger;

    if (trigger === 0 || trigger === prevTrigger) {
      return;
    }

    let toggleTimer: number | undefined;
    let intervalId: number | undefined;

    setPhase("in");
    setCurrentEmotion(startEmotion);

    if (startEmotion !== endEmotion) {
      toggleTimer = window.setTimeout(() => {
        setCurrentEmotion(endEmotion);

        intervalId = window.setInterval(() => {
          setCurrentEmotion((prev) =>
            prev === startEmotion ? endEmotion : startEmotion,
          );
        }, cycleInterval);
      }, emotionDelay);
    }

    const t1 = window.setTimeout(() => {
      if (toggleTimer) window.clearTimeout(toggleTimer);
      if (intervalId) window.clearInterval(intervalId);
      setPhase("out");
    }, duration);

    const t2 = window.setTimeout(() => {
      setPhase("hidden");
    }, duration + 600);

    return () => {
      if (toggleTimer) window.clearTimeout(toggleTimer);
      if (intervalId) window.clearInterval(intervalId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [
    trigger,
    startEmotion,
    endEmotion,
    duration,
    emotionDelay,
    cycleInterval,
  ]);

  if (phase === "hidden") return null;

  return (
    <div className={`${styles.wrap} ${styles[direction]}`} aria-hidden>
      <div
        key={trigger}
        className={`${styles.indicator} ${phase === "out" ? styles.out : styles.in}`}
        style={
          {
            ["--size" as string]: `${size}px`,
            ["--angle" as string]: `${ANGLE[direction]}deg`,
          } as React.CSSProperties
        }
      >
        <span className={styles.ping} />
        <span className={styles.ping2} />
        <span className={styles.orbit}>
          <span className={styles.pointer} />
        </span>
        <div className={styles.ring}>
          <Character emotion={currentEmotion} size={size - 12} />
        </div>
        {message && (
          <div className={styles.bubble}>
            <span className={styles.tail} aria-hidden />
            <p>{message}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export const OffscreenCharacter = memo(OffscreenCharacterBase);
export default OffscreenCharacter;
