"use client";

import Image from "next/image";
import styles from "./Character.module.css";

interface CharacterProps {
  emotion: Emotion;
  size?: number;
  slideDuration?: number; // 슬라이드 퇴장/등장 시간(ms)
  loadingDuration?: number; // 로딩 이미지 유지 시간(ms)
}

export const EMOTIONS = [
  "joy",
  "moved",
  "regret",
  "disappointed",
  "neutral",
  "glass",
  "loading",
  "last",
  "surprised",
  "cold",
  "excited",
  "puzzled",
] as const;
export type Emotion = (typeof EMOTIONS)[number];

interface CharacterProps {
  emotion: Emotion;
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
  surprised: "/놀란.png",
  cold: "/추운.png",
  excited: "/신난.png",
  puzzled: "/어리둥절.png",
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
  surprised: "놀란표정",
  cold: "추운표정",
  excited: "신난표정",
  puzzled: "/어리둥절,.png",
};

type Phase = "idle" | "exit" | "loading" | "enter";

// EMOTION_IMAGES, EMOTION_ALT는 기존 그대로

export default function Character({
  emotion = "neutral",
  size = 50,
  fadeDuration = 260,
}: CharacterProps) {
  return (
    <div
      className={styles.charactor}
      style={{
        width: size,
        height: size,
        ["--fade-ms" as string]: `${fadeDuration}ms`,
      }}
      role="img"
      aria-label={EMOTION_ALT[emotion]}
    >
      {EMOTIONS.map((key) => (
        <Image
          key={key}
          src={EMOTION_IMAGES[key]}
          alt=""
          aria-hidden
          width={size * 2} // scale(1.5)로 확대되니 2배로 받아야 선명해요
          height={size * 2}
          className={`${styles.charImg} ${styles[key]} ${key === emotion ? styles.active : ""}`}
        />
      ))}
    </div>
  );
}
