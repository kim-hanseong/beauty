"use client";

import React, { useCallback } from "react";
import { useQuery } from "@tanstack/react-query";

import { useModalStack } from "@/app/provider/modal-context";
import { getSkinRoutine } from "@/entities/skin-record/api/skinRecord";
import { formatShortDate } from "@/shared/lib/formatShortDate";
import { getDayOfWeekFromDateStr } from "@/shared/lib/getDayOfWeekLabel";
import { MODAL_KEYS } from "@/shared/lib/modalkeys";
import { queryKeys } from "@/shared/lib/querykeys";

import styles from "./RecordDetailModal.module.css";
import { ImageZoomModal } from "./ImageModal";
import { RecordModalLoading } from "./RecordModalSkeleton";
import { RecordModalError } from "./RecordModalError";
import { RecordModalEmpty } from "./RecordModalEmpty";
import { CloseBtn } from "@/shared/ui/closeBtn/closeBtn";
import { SkinConcern } from "@/shared/type/SkinConcern";
import Image from "next/image";
import {
  getSafePhotos,
  toRoutineList,
  toTrimmedText,
} from "@/entities/skin-record/lib/reocrdFormat";
import { SkinRecordData } from "@/entities/skin-record/model";

interface RecordDetailModalProps {
  selectedDate: string;
  initialData?: SkinRecordData;
}

export const RecordDetailModal: React.FC<RecordDetailModalProps> = ({
  selectedDate,
  initialData,
}) => {
  const { openModal, closeModal } = useModalStack();

  const {
    data: skinData,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: queryKeys.skin.daily(selectedDate),
    queryFn: () => getSkinRoutine(selectedDate),
    enabled: !initialData && Boolean(selectedDate),
  });

  const handleImageClick = useCallback(
    (url: string) => {
      openModal(
        MODAL_KEYS.IMAGE_MODL,
        <ImageZoomModal imgUrl={url} onClose={closeModal} />,
      );
    },
    [openModal, closeModal],
  );

  const record = initialData ?? skinData;

  if (!initialData && isLoading) return <RecordModalLoading />;
  if (!initialData && isError)
    return <RecordModalError onRetry={refetch} onClose={closeModal} />;
  if (!record)
    return <RecordModalEmpty dateText={selectedDate} onClose={closeModal} />;

  const photoList = getSafePhotos(record.photos);
  const amList = toRoutineList(record.routineAm);
  const pmList = toRoutineList(record.routinePm);
  const noteText = toTrimmedText(record.noteinfo);

  const meals = [
    { label: "아침", value: toTrimmedText(record.breakfast) },
    { label: "점심", value: toTrimmedText(record.lunch) },
    { label: "저녁", value: toTrimmedText(record.dinner) },
    { label: "간식", value: toTrimmedText(record.snack) },
  ];

  const displayDateTitle = selectedDate
    ? `${formatShortDate(selectedDate).replace("/", "월 ")}일 ${getDayOfWeekFromDateStr(selectedDate, "long")}`
    : "기록 상세";

  return (
    <dialog
      open
      className={styles.dialogModal}
      onClick={closeModal}
      onCancel={closeModal}
    >
      <div className={styles.sheet} onClick={(e) => e.stopPropagation()}>
        <div className={styles.grab} aria-hidden="true" />
        <RecordModalHeader title={displayDateTitle} onClose={closeModal} />
        <div className={styles.mbody}>
          <PhotoSection photos={photoList} onImageClick={handleImageClick} />
          <MealSection meals={meals} />
          {(amList.length > 0 || pmList.length > 0) && (
            <RoutineSection amList={amList} pmList={pmList} />
          )}
          <TagSection tags={Array.isArray(record.note) ? record.note : []} />
          <NoteInfo noteText={noteText} />
        </div>
      </div>
    </dialog>
  );
};

/* ------------------------------------------------------------------ */
/* 하위 컴포넌트: JSX에 등장하는 순서대로 배치                           */
/* ------------------------------------------------------------------ */

interface RecordModalHeaderProps {
  title: string;
  onPrevDate?: () => void;
  onNextDate?: () => void;
  onClose: () => void;
}

const RecordModalHeader = ({ title, onClose }: RecordModalHeaderProps) => (
  <div className={styles.mh}>
    <div className={styles.headLeft}>
      <small className={styles.eyebrow}>오늘의 기록</small>
      <h3 className={styles.dateHeading}>{title}</h3>
    </div>
    <div className={styles.headActions}>
      <CloseBtn onClose={onClose} />
    </div>
  </div>
);

interface PhotoSectionProps {
  photos: string[];
  onImageClick: (url: string) => void;
}

const PhotoSection = ({ photos, onImageClick }: PhotoSectionProps) => (
  <div className={styles.photoCard}>
    {photos.length > 0 ? (
      <div className={styles.photoGrid}>
        {photos.map((url, idx) => (
          <button
            key={`${url}-${idx}`}
            type="button"
            className={styles.photoItem}
            aria-label={`피부 사진 ${idx + 1} 확대`}
            onClick={() => onImageClick(url)}
          >
            <Image
              src={url}
              alt={`피부 사진 ${idx + 1}`}
              fill
              sizes="100px"
              className={styles.photoImg}
            />
          </button>
        ))}
      </div>
    ) : (
      <div className={styles.photoEmptyBox}>
        <span>오늘 찍은 피부 사진</span>
      </div>
    )}
  </div>
);
interface MealSectionProps {
  meals: Array<{ label: string; value: string }>;
}

const MealSection = ({ meals }: MealSectionProps) => (
  <div className={styles.sectionCard}>
    <div className={styles.sectionTitle}>식단</div>
    <div className={styles.mealList}>
      {meals.map((meal) => (
        <div key={meal.label} className={styles.mealRow}>
          <span className={styles.mealKey}>{meal.label}</span>
          <span className={meal.value ? styles.mealVal : styles.mealMuted}>
            {meal.value || "기록 없음"}
          </span>
        </div>
      ))}
    </div>
  </div>
);

type RoutineItem = string | { id?: string | number; title?: string };

interface RoutineSectionProps {
  amList: RoutineItem[];
  pmList: RoutineItem[];
}

const RoutineSection = ({ amList, pmList }: RoutineSectionProps) => (
  <div className={styles.sectionCard}>
    <div className={styles.sectionTitle}>세안 · 루틴</div>
    <div className={styles.routineCols}>
      <RoutineColumn title="아침" items={amList} />
      <div className={styles.routineDivider} />
      <RoutineColumn title="저녁" items={pmList} />
    </div>
  </div>
);

interface RoutineColumnProps {
  title: string;
  items: RoutineItem[];
}

const RoutineColumn = ({ title, items }: RoutineColumnProps) => (
  <div className={styles.routineCol}>
    <div className={styles.routineColHead}>{title}</div>
    {items.length > 0 ? (
      <ul className={styles.routineCheckList}>
        {items.map((item, idx) => {
          const label = typeof item === "string" ? item : item.title;
          const key =
            typeof item === "string" ? `${item}-${idx}` : (item.id ?? idx);

          return (
            <li
              key={key}
              className={`${styles.routineCheckItem} ${styles.routineItemChecked}`}
            >
              <span
                className={`${styles.checkCircle} ${styles.checked}`}
                aria-hidden="true"
              >
                ✓
              </span>
              <span className={styles.routineNameDone}>{label}</span>
            </li>
          );
        })}
      </ul>
    ) : (
      <p className={styles.routineEmpty}>기록 없음</p>
    )}
  </div>
);

interface TagSectionProps {
  tags: SkinConcern[];
}

const TagSection = ({ tags }: TagSectionProps) => (
  <div className={styles.sectionCard}>
    <div className={styles.sectionTitle}>오늘의 피부 태그</div>
    {tags.length > 0 ? (
      <div className={styles.tagRow}>
        {tags.map((tag, i) => (
          <span key={`${tag}-${i}`} className={styles.skinTagPill}>
            <i className={styles.skinTagDot} aria-hidden="true" />
            {tag}
          </span>
        ))}
      </div>
    ) : (
      <p className={styles.mutedText}>등록된 피부 태그가 없어요.</p>
    )}
  </div>
);

interface NoteInfo {
  noteText: string;
}

const NoteInfo = ({ noteText }: NoteInfo) => (
  <div className={styles.sectionCard}>
    <div className={styles.sectionTitle}>특이사항</div>
    <p className={styles.noteBodyText}>{noteText || "특이사항이 없습니다."}</p>
  </div>
);
