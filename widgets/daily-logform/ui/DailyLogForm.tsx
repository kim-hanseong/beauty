"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Controller, useForm, useWatch, type Control } from "react-hook-form";

import { useModalStack } from "@/app/provider/modal-context";
import { getSkinRoutine } from "@/entities/skin-record/api/skinRecord";
import type {
  MealSlot,
  RoutineTab,
  SkinRecordData,
} from "@/entities/skin-record/model";
import type { Emotion } from "@/features/charactor/ui/Character";
import { compressImage } from "@/shared/lib/imageUtils";
import { MODAL_KEYS } from "@/shared/lib/modalkeys";
import { queryKeys } from "@/shared/lib/querykeys";
import { STORAGE_KEYS } from "@/shared/lib/storageKeys";
import { useAddUseSkin } from "@/shared/query/useAddSkinCareMutate";
import type { SavedSkinRecord } from "@/shared/type/saveRecord";
import { Card } from "@/shared/ui/Card";
import OffscreenCharacter from "@/shared/ui/character";

import { applyPreviousRecord } from "../model/applyPreviousRecord";
import { useFirstSuggestByField } from "../model/firstSuggest";
import { getInitialSkinValues } from "../model/getInitalSkinValues";
import { useSaveSkinRecord } from "../model/useDailyLogForm";
import { useSkinFormDraft } from "../model/useSkinFormDraft";

import styles from "./DailyLogForm.module.css";
import { DailyLogSkeleton } from "./Loading/DailyLogSkeleton";
import { MealLogCard } from "./meal/MealLogCard";
import { ImportPreviousRecordModal } from "./Modal/ImportPreviousRecordModal";
import { NoteTextarea } from "./noteinfo/Note";
import { NoteAndTagCard } from "./note/NoteAndTagCard";
import { PhotoUploadCard } from "./photo/PhotoUploadCard";
import { ScoreGaugeCard } from "./condition/ScoreGaugeCard";
import { SleepCard } from "./sleep/SleepCard";
import { StressBar } from "./stress/StressCard";
import { toggleRoutineStep } from "../model/toggleRoutine";

import { RoutineCheckCard } from "./wash/RoutineCheckCard";
import { createPhotoChangeHandler } from "@/shared/lib/photoUpload";
import { normalizeEmotion } from "@/shared/lib/emotion/normalizeEmotion";
import { SkinConcern } from "@/shared/type/skinOptions";

const FORM_UPDATE_OPTS = { shouldDirty: true, shouldValidate: true };
const MAX_PHOTOS = 3;

interface DailyLogFormProps {
  selectedDate: string;
  savedRecords?: SavedSkinRecord[];
}

export const DailyLogForm = ({
  selectedDate,
  savedRecords,
}: DailyLogFormProps) => {
  // 1. 화면 상태와 외부 연결
  const [currentTab, setCurrentTab] = useState<RoutineTab>("am");
  const { openModal, closeModal } = useModalStack();

  // 2. 서버 데이터
  const { data: skinData, isLoading: skinLoading } = useQuery({
    queryKey: [...queryKeys.skin.record(), selectedDate],
    queryFn: () => getSkinRoutine(selectedDate),
  });

  // 3. 폼 상태
  const methods = useForm<SkinRecordData>({
    defaultValues: {
      ...getInitialSkinValues(selectedDate, skinData),
      date: selectedDate,
    },
  });
  const { control, setValue, getValues } = methods;

  useSkinFormDraft({
    methods,
    skinData,
    storageKey: `${STORAGE_KEYS.STORAGE_DRAFT_KEY}:${selectedDate}`,
  });

  const routineAm = useWatch({ control, name: "routineAm" }) ?? [];
  const routinePm = useWatch({ control, name: "routinePm" }) ?? [];
  const breakfast = useWatch({ control, name: "breakfast" }) ?? "";
  const lunch = useWatch({ control, name: "lunch" }) ?? "";
  const dinner = useWatch({ control, name: "dinner" }) ?? "";
  const snack = useWatch({ control, name: "snack" }) ?? "";

  // 4. 저장 mutation
  const saveMutation = useSaveSkinRecord({ todayFormatted: selectedDate });
  const { mutate: saveUseSkin, isPending: isSavingUseSkin } = useAddUseSkin();

  // 5. AI 제안과 퀘스트
  const helperRecord = useMemo(
    () =>
      Array.isArray(savedRecords?.[0]?.suggestions)
        ? savedRecords[0].suggestions.filter((s) => Boolean(s?.field))
        : [],
    [savedRecords],
  );

  const questRecord = useMemo(
    () =>
      Array.isArray(savedRecords?.[0]?.q)
        ? savedRecords[0].q.filter((s) => Boolean(s?.field))
        : [],
    [savedRecords],
  );

  const suggestByField = useFirstSuggestByField(helperRecord);

  // 6. 캐릭터 연출 상태
  const [ping, setPing] = useState(0);
  const [startEmotion, setStartEmotion] = useState<Emotion>("neutral");
  const [endEmotion, setEndEmotion] = useState<Emotion>("neutral");
  const [characterText, setCharacterText] = useState("");

  // 7. 선택 날짜와 폼 날짜 동기화
  useEffect(() => {
    if (getValues("date") !== selectedDate) {
      setValue("date", selectedDate, { shouldDirty: false });
    }
  }, [selectedDate, getValues, setValue]);

  // 8. 이벤트 핸들러
  const handleStepToggle = useCallback(
    (
      tab: RoutineTab,
      stepName: string,
      ingredients: string[],
      category?: string,
    ) => {
      const fieldName = tab === "am" ? "routineAm" : "routinePm";
      const currentList = getValues(fieldName) ?? [];

      setValue(
        fieldName,
        toggleRoutineStep(currentList, stepName, ingredients, category),
        FORM_UPDATE_OPTS,
      );
    },
    [getValues, setValue],
  );

  const handleMealChange = useCallback(
    (field: MealSlot, value: string) => {
      setValue(field, value, FORM_UPDATE_OPTS);
    },
    [setValue],
  );

  const handleOpenImportModal = useCallback(() => {
    openModal(
      MODAL_KEYS.SAVE_ROUTINE,
      <ImportPreviousRecordModal
        onClose={closeModal}
        onConfirm={(result) => {
          applyPreviousRecord(methods, result);
          closeModal();
        }}
      />,
    );
  }, [openModal, closeModal, methods]);

  const handleSuggestionAchieved = useCallback(
    (suggestionId: string) => {
      const matchedQuest = questRecord.find((q) => q?.id === suggestionId);
      const targetMent = Array.isArray(matchedQuest?.dayMents)
        ? matchedQuest.dayMents[0]
        : undefined;

      if (!targetMent) return;

      if (typeof targetMent.text === "string") {
        setCharacterText(targetMent.text);
      }

      const nextStart = normalizeEmotion(targetMent.startEmotion);
      if (nextStart) setStartEmotion(nextStart);

      const nextEnd = normalizeEmotion(targetMent.endEmotion);
      if (nextEnd) setEndEmotion(nextEnd);

      setPing((n) => n + 1);
    },
    [questRecord],
  );

  const handleSave = methods.handleSubmit((data) => {
    saveUseSkin({ routineAm, routinePm });
    saveMutation.mutate(data);
  });

  const isSaving = saveMutation.isPending || isSavingUseSkin;

  if (skinLoading) {
    return <DailyLogSkeleton />;
  }

  return (
    <Card>
      <OffscreenCharacter
        trigger={ping}
        startEmotion={startEmotion}
        endEmotion={endEmotion}
        emotionDelay={1850}
        cycleInterval={1550}
        duration={2600}
        direction="up"
        message={characterText}
      />

      <div className={styles.app}>
        <DailyLogHeader onImportClick={handleOpenImportModal} />

        <Controller
          name="sleepHours"
          control={control}
          render={({ field }) => (
            <SleepCard
              sleep={field.value}
              onSleepChange={field.onChange}
              suggestByField={suggestByField}
            />
          )}
        />

        <Controller
          name="stressScore"
          control={control}
          render={({ field }) => (
            <StressBar
              value={field.value}
              onChange={field.onChange}
              suggestByField={suggestByField}
            />
          )}
        />

        <RoutineCheckCard
          currentTab={currentTab}
          onTabChange={setCurrentTab}
          checkedSteps={{ am: routineAm, pm: routinePm }}
          onStepToggle={handleStepToggle}
          suggestByField={suggestByField}
          onSuggestionCheck={handleSuggestionAchieved}
        />

        <MealLogCard
          breakfast={breakfast}
          lunch={lunch}
          dinner={dinner}
          snack={snack}
          onChange={handleMealChange}
          suggestByField={suggestByField}
          setStartEmotion={setStartEmotion}
          setEndEmotion={setEndEmotion}
          setPing={setPing}
          onSuggestionCheck={handleSuggestionAchieved}
        />

        <PhotoField control={control} />
        <NoteTagField control={control} />

        <Controller
          name="noteinfo"
          control={control}
          render={({ field }) => (
            <NoteTextarea value={field.value ?? ""} onChange={field.onChange} />
          )}
        />

        <Controller
          name="condition"
          control={control}
          render={({ field }) => (
            <ScoreGaugeCard value={field.value} onChange={field.onChange} />
          )}
        />

        <button
          type="button"
          className={styles.saveButton}
          onClick={handleSave}
          disabled={isSaving}
        >
          {isSaving ? "저장 중..." : "오늘의 기록 저장하기"}
        </button>
      </div>
    </Card>
  );
};

/* ------------------------------------------------------------------ */
/* 하위 컴포넌트: JSX에 등장하는 순서대로 배치                           */
/* ------------------------------------------------------------------ */

interface DailyLogHeaderProps {
  onImportClick: () => void;
}

const DailyLogHeader = ({ onImportClick }: DailyLogHeaderProps) => (
  <header className={styles.header}>
    <h1 className={styles.title}>오늘의 기록</h1>
    <button type="button" className={styles.imp} onClick={onImportClick}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
        <path d="M3 3v5h5" />
        <path d="M12 7v5l3 2" />
      </svg>
      이전 기록 불러오기
    </button>
  </header>
);

interface FormFieldProps {
  control: Control<SkinRecordData>;
}

const PhotoField = ({ control }: FormFieldProps) => (
  <Controller
    name="photos"
    control={control}
    render={({ field }) => {
      const currentPhotos = field.value ?? [];
      const handlePhotoChange = createPhotoChangeHandler({
        getCurrentPhotos: () => currentPhotos,
        onChange: field.onChange,
        maxPhotos: MAX_PHOTOS,
        compressImage,
        onError: (error) => console.error("이미지 압축 중 오류:", error),
      });

      const handlePhotoRemove = (indexToRemove: number) => {
        field.onChange(
          currentPhotos.filter((_, index) => index !== indexToRemove),
        );
      };

      return (
        <PhotoUploadCard
          photos={currentPhotos}
          onPhotoChange={handlePhotoChange}
          onPhotoRemove={handlePhotoRemove}
        />
      );
    }}
  />
);

const NoteTagField = ({ control }: FormFieldProps) => (
  <Controller
    name="note"
    control={control}
    render={({ field }) => {
      const tags = field.value ?? [];

      const handleTagToggle = (tag: SkinConcern) => {
        field.onChange(
          tags.includes(tag)
            ? tags.filter((t: string) => t !== tag)
            : [...tags, tag],
        );
      };
      return <NoteAndTagCard note={tags} onTagToggle={handleTagToggle} />;
    }}
  />
);
