"use client";

import Image from "next/image";
import styles from "./t.module.css";

export const EMOTIONS = [
  "joy",
  "moved",
  "regret",
  "disappointed",
  "neutral",
  "glass",
  "loading",
  "last",
  "puzzled",
  "excited",
  "briefing",
  "surprised",
] as const;
export type Emotion = (typeof EMOTIONS)[number];

export interface CharacterProps {
  emotion: Emotion;
  /** true면 아래로 내려가 안 보이게 숨기고, false면 다시 위로 올라옵니다 */
  dropDown?: boolean;
  size?: number;
  fadeDuration?: number; // 전환 시간(ms)
}

const EMOTION_IMAGES: Record<Emotion, string> = {
  joy: "/웃는.png",
  moved: "/감동.png",
  regret: "/대기.png",
  disappointed: "/실망.png",
  neutral: "/대기.png",
  glass: "/분석이.png",
  loading: "/로딩.png",
  last: "/마지막.png",
  puzzled: "/어리둥절.png",
  excited: "/신난.png",
  briefing: "/브리핑.png",
  surprised: "/대단히놀란.png",
};

const EMOTION_ALT: Record<Emotion, string> = {
  joy: "기쁜 표정",
  moved: "감동한 표정",
  regret: "아쉬운 표정",
  disappointed: "실망한 표정",
  neutral: "평온한 표정",
  glass: "유리 표정",
  loading: "대기",
  last: "마무리",
  puzzled: "어리둥절",
  excited: "신난",
  briefing: "브리핑",
  surprised: "놀란",
};

export default function Character({
  emotion = "neutral",
  dropDown = false,
  size = 50,
  fadeDuration = 260,
}: CharacterProps) {
  const activeEmotion: Emotion = dropDown ? "briefing" : emotion;

  return (
    <div
      className={`${styles.charactor} ${dropDown ? styles.dropped : ""}`}
      style={{
        width: size,
        height: size,
        ["--fade-ms" as string]: `${fadeDuration}ms`,
      }}
      role="img"
      aria-label={EMOTION_ALT[activeEmotion]}
    >
      <div className={styles.imageStage}>
        {EMOTIONS.map((key) => (
          <Image
            key={key}
            src={EMOTION_IMAGES[key]}
            alt=""
            aria-hidden
            width={size * 2}
            height={size * 2}
            className={`${styles.charImg} ${styles[key]} ${key === activeEmotion ? styles.active : ""}`}
          />
        ))}
      </div>
    </div>
  );
}
