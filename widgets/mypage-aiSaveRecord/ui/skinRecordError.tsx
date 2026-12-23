"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./skinRecordError.module.css";
import { Off } from "@/shared/ui/character/q";
import { Emotion } from "@/features/charactor/ui/Character";
import { SubmitButton } from "@/shared/ui/saveBtn/saveBtn";

interface MyPageErrorProps {
  reset: () => void;
}

export default function MyPageError({ reset }: MyPageErrorProps) {
  const [ping, setPing] = useState(1);
  const [text, setText] = useState(
    "피부 분석을 불러오지 못했어요 , 인터넷 연결을 확인하고 다시 불러와 주세요",
  );
  const [startEmotion, setStartEmotion] = useState<Emotion>("puzzled");
  const [endEmotion, setEndEmotion] = useState<Emotion>("joy");
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [isDrop, setIsDrop] = useState(false);

  return (
    <div className={styles.wrapper}>
      <main className={styles.app}>
        <section className={styles.stateCard} role="alert">
          <Off
            dropDown={isDrop}
            trigger={ping}
            startEmotion={startEmotion}
            endEmotion={endEmotion}
            emotionDelay={1850}
            cycleInterval={1550}
            duration={2600}
            direction="up"
            message={text}
          />
          <SubmitButton
            type="button"
            title="다시 불러오기"
            submittingLabel="다시 불러오는 중..."
            variant="primary"
            onSubmit={reset}
          />

          <Link href="/mypage/contact" className={styles.linkBtn}>
            계속 안 되면 문의하기
          </Link>
        </section>
      </main>
    </div>
  );
}
