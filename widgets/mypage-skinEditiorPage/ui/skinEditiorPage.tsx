"use client";
import { ReactNode, useEffect, useRef, useState } from "react";
import styles from "./skinEditorPage.module.css";
import { SKIN_TYPE_OPTIONS } from "@/shared/type/skinType";
import {
  SKIN_CONCERN_OPTIONS,
  SkinConcern,
  SkinType,
  SUGGESTED_INGREDIENTS,
  SuggestedIngredient,
} from "@/shared/type/SkinConcern";

import {
  Controller,
  FormProvider,
  useForm,
  useFormContext,
} from "react-hook-form";
import { AGE_GROUPS } from "@/shared/type/age.Type";
import { SkinProfile } from "@/shared/type/user";
import { SkinProfileLoading } from "./skinProfileLoading";
import { SkinProfileError } from "./skinProfileError";
import { useUser } from "@/entities/user/api/useUserQuery";
import { useAddUser } from "@/features/edit-profile/useUpdateProfileMutation";

const MAX_CONCERNS = 3;

export default function RoutineEditorPage() {
  const {
    data,
    isLoading: profileLoad,
    isError: profileError,
    refetch,
  } = useUser();

  const methods = useForm<SkinProfile>({
    defaultValues: {
      skinType: "건성",
      concerns: [],
      avoidIngredients: [],
      ageGroup: "20대",
      gender: "남성",
    },
  });
  const { reset } = methods;

  useEffect(() => {
    if (!data) return;

    reset({
      ...data,
      skinType: (data.skinType ?? data.skinType ?? "건성") as SkinType,
      concerns: (data.concerns ?? data.concerns ?? []) as SkinConcern[],
      avoidIngredients: (data.avoidIngredients ?? []) as SuggestedIngredient[],
      ageGroup: data.ageGroup ?? "20대",
      gender: data.gender ?? "남성",
    });
  }, [data, reset]);

  const { mutate: addUser } = useAddUser();

  const onValidSubmit = (payload: SkinProfile) => {
    console.log("저장할 피부 설정:", payload);
    addUser(payload);
  };

  const handleFormSubmit = (values: SkinProfile) => {
    const payload: SkinProfile = {
      ...values,
      skinType: values.skinType,
      concerns: values.concerns ?? [],
      avoidIngredients: values.avoidIngredients ?? [],
      ageGroup: values.ageGroup || "20대",
      gender: values.gender || "기타",
    };

    onValidSubmit(payload);
  };

  if (profileLoad) return <SkinProfileLoading />;
  if (profileError) return <SkinProfileError onRetry={refetch} />;

  return (
    <FormProvider {...methods}>
      <RoutineEditorLayout
        title="피부 프로필 수정"
        onSubmit={methods.handleSubmit(handleFormSubmit)}
      >
        <SkinTypeSection />
        <SkinConcernSection />
        <AvoidIngredientSection />
        <AgeGroupSection />
      </RoutineEditorLayout>
    </FormProvider>
  );
}

function SkinTypeSection() {
  const { control, watch } = useFormContext<SkinProfile>();
  const value = watch("skinType");
  const refs = useRef<Record<string, HTMLDivElement | null>>({});
  const mounted = useRef(false);

  // 다른 카드를 눌러 이전 카드가 접히면 위치가 밀리므로, 펼친 카드가 보이게 부드럽게 맞춰 준다
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true; // 첫 렌더에서는 스크롤하지 않음
      return;
    }
    if (!value) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const t = setTimeout(() => {
      refs.current[value]?.scrollIntoView({
        block: "nearest",
        behavior: reduce ? "auto" : "smooth",
      });
    }, 320); // 펼침 애니메이션(0.3s)이 끝난 뒤
    return () => clearTimeout(t);
  }, [value]);

  return (
    <section className={styles.card}>
      <h2>피부 타입</h2>
      <p className={styles.cardHint}>가장 가까운 하나를 골라 주세요</p>
      <Controller
        name="skinType"
        control={control}
        render={({ field }) => {
          const currentValue = field.value || null;

          const move = (from: number, dir: 1 | -1) => {
            const next =
              SKIN_TYPE_OPTIONS[
                (from + dir + SKIN_TYPE_OPTIONS.length) %
                  SKIN_TYPE_OPTIONS.length
              ];
            field.onChange(next.label);
            refs.current[next.label]?.focus();
          };

          return (
            <div
              role="radiogroup"
              aria-label="피부 타입"
              className={styles.group}
            >
              {SKIN_TYPE_OPTIONS.map((o, i) => {
                const on = o.label === currentValue;
                const focusable = on || (!currentValue && i === 0);
                return (
                  <div
                    key={o.label}
                    ref={(el) => {
                      refs.current[o.label] = el;
                    }}
                    role="radio"
                    aria-checked={on}
                    tabIndex={focusable ? 0 : -1}
                    className={`${styles.card} ${on ? styles.on : ""}`}
                    onClick={() => field.onChange(o.label)}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
                        e.preventDefault();
                        move(i, 1);
                      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
                        e.preventDefault();
                        move(i, -1);
                      } else if (e.key === " " || e.key === "Enter") {
                        e.preventDefault();
                        field.onChange(o.label);
                      }
                    }}
                  >
                    <div className={styles.head}>
                      <span className={styles.dot} aria-hidden="true">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M5 12.5l4.5 4.5L19 7.5" />
                        </svg>
                      </span>
                      <span className={styles.txt}>
                        <b>{o.label}</b>
                        <small>{o.description}</small>
                      </span>
                      <span className={styles.chev} aria-hidden="true">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M6 9l6 6 6-6" />
                        </svg>
                      </span>
                    </div>

                    {/* 선택된 카드만 펼쳐지는 설명 영역 */}
                    <div className={styles.body} aria-hidden={!on}>
                      <div className={styles.inner}>
                        <p className={styles.cap}>이런 분들이 골라요</p>
                        <ul className={styles.list}>
                          {o.examples.map((ex, j) => (
                            <li
                              key={j}
                              style={{ "--i": j } as React.CSSProperties}
                            >
                              {ex}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        }}
      />
    </section>
  );
}

function SkinConcernSection() {
  const { control } = useFormContext<SkinProfile>();

  return (
    <Controller
      name="concerns"
      control={control}
      render={({ field }) => {
        const selectedConcerns = field.value ?? [];

        const toggleConcern = (value: SkinConcern) => {
          const selected = selectedConcerns.includes(value);
          if (selected) {
            field.onChange(selectedConcerns.filter((item) => item !== value));
            return;
          }
          if (selectedConcerns.length >= MAX_CONCERNS) return;
          field.onChange([...selectedConcerns, value]);
        };

        return (
          <section className={styles.card}>
            <h2>피부 고민</h2>
            <p className={styles.cardHint}>
              AI 평가에 반영돼요. 최대 {MAX_CONCERNS}개까지 고를 수 있어요
            </p>
            <div className={styles.chips}>
              {SKIN_CONCERN_OPTIONS.map((concern, idx) => {
                const selected = selectedConcerns.includes(concern);
                return (
                  <button
                    type="button"
                    key={idx}
                    className={styles.chip}
                    aria-pressed={selected}
                    disabled={
                      !selected && selectedConcerns.length >= MAX_CONCERNS
                    }
                    onClick={() => toggleConcern(concern)}
                  >
                    {concern}
                  </button>
                );
              })}
            </div>
            <p className={styles.count}>
              {selectedConcerns.length} / {MAX_CONCERNS} 선택
            </p>
          </section>
        );
      }}
    />
  );
}

function AvoidIngredientSection() {
  const { watch, setValue, getValues } = useFormContext<SkinProfile>();

  const avoidList = watch("avoidIngredients") ?? [];
  const [recentlyAdded, setRecentlyAdded] = useState<string | null>(null);
  const popTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (popTimerRef.current) {
        window.clearTimeout(popTimerRef.current);
      }
    };
  }, []);

  const triggerPop = (ingredient: string) => {
    setRecentlyAdded(ingredient);
    if (popTimerRef.current) {
      window.clearTimeout(popTimerRef.current);
    }
    popTimerRef.current = window.setTimeout(() => {
      setRecentlyAdded(null);
    }, 300);
  };

  const addIngredient = (value: SuggestedIngredient) => {
    const currentAvoid = getValues("avoidIngredients") ?? [];

    if (!value || currentAvoid.includes(value)) {
      return;
    }

    setValue("avoidIngredients", [...currentAvoid, value], {
      shouldDirty: true,
      shouldValidate: true,
    });
    triggerPop(value);
  };

  const removeIngredient = (ingredient: SuggestedIngredient) => {
    const currentAvoid = getValues("avoidIngredients") ?? [];

    setValue(
      "avoidIngredients",
      currentAvoid.filter((item) => item !== ingredient),
      { shouldDirty: true, shouldValidate: true },
    );

    if (recentlyAdded === ingredient) {
      setRecentlyAdded(null);
    }
  };

  const filteredSuggestions = SUGGESTED_INGREDIENTS.filter(
    (item) => !avoidList.includes(item),
  );

  return (
    <section className={styles.card}>
      <h2>피하고 싶은 성분</h2>
      <p className={styles.cardHint}>이 성분은 AI가 제안하지 않아요</p>

      <div className={styles.tags}>
        {avoidList.length > 0 ? (
          avoidList.map((ingredient) => {
            const isJustAdded = recentlyAdded === ingredient;
            return (
              <span
                className={`${styles.tag} ${isJustAdded ? styles.tagAdded : ""}`}
                key={ingredient}
              >
                {ingredient}
                <button
                  type="button"
                  aria-label={`${ingredient} 삭제`}
                  onClick={() => removeIngredient(ingredient)}
                >
                  ✕
                </button>
              </span>
            );
          })
        ) : (
          <span className={styles.emptyText}>아직 없어요</span>
        )}
      </div>

      <div className={styles.suggestions}>
        {filteredSuggestions.map((ingredient) => (
          <button
            type="button"
            key={ingredient}
            onClick={() => addIngredient(ingredient)}
          >
            + {ingredient}
          </button>
        ))}
      </div>
    </section>
  );
}
function AgeGroupSection() {
  const { control } = useFormContext<SkinProfile>();

  return (
    <section className={styles.card}>
      <h2>연령대</h2>
      <p className={styles.cardHint}>선택 사항이에요</p>
      <Controller
        name="ageGroup"
        control={control}
        render={({ field }) => (
          <div className={styles.chips}>
            {AGE_GROUPS.map((age) => (
              <button
                type="button"
                key={age}
                className={styles.chip}
                aria-pressed={field.value === age}
                onClick={() => field.onChange(field.value === age ? "" : age)}
              >
                {age}
              </button>
            ))}
          </div>
        )}
      />
    </section>
  );
}

type RoutineEditorLayoutProps = {
  title: string;
  onBack?: () => void;
  onSubmit?: () => void;
  isSubmitting?: boolean;
  preview?: ReactNode;
  children: ReactNode;
};

export function RoutineEditorLayout({
  title,
  onBack,
  onSubmit,
  isSubmitting = false,
  children,
}: RoutineEditorLayoutProps) {
  return (
    <main className={styles.page}>
      <form className={styles.app} onSubmit={onSubmit} noValidate>
        <section>{children}</section>

        <button
          type="submit"
          className={styles.saveButton}
          disabled={isSubmitting}
          onSubmit={onSubmit}
        >
          저장하기
        </button>
      </form>
    </main>
  );
}
