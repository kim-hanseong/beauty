"use client";

import Image from "next/image";
import React, { useState, useId, useRef, useEffect } from "react";
import styles from "./WashRoutineEditModal.module.css";
import { useDebounce } from "@/shared/lib/useDebounce";
import { useSaveRoutineMutation } from "@/widgets/daily-logform/model/useSaveRoutineMutation";
import { useProductSearchQuery } from "@/shared/query/useProductSearchQuery";
import { renderHighlightedText } from "@/shared/lib/highLightText";
import { SuggestMapByField } from "@/widgets/daily-logform/model/firstSuggest";
import { CategoryMenu } from "@/features/routine-add/ui/categoryMenu";
import { useRecommendQuery } from "@/shared/query/useRecommendQuery";
import { RoutineTab, SkinProductBase } from "@/entities/skin-record/model";
import { CosmeticCategory } from "@/shared/type/SkinConcern";

export interface RoutineEditModalProps {
  currentTab: RoutineTab;
  currentData: {
    am: SkinProductBase[];
    pm: SkinProductBase[];
  };
  onSave?: (routines: { am: string[]; pm: string[] }) => void;
  onClose?: () => void;
  suggestByField: SuggestMapByField;
}

export const RoutineEditModal: React.FC<RoutineEditModalProps> = ({
  currentTab,
  onClose,
  currentData,
  suggestByField,
}) => {
  const [tab, setTab] = useState<"am" | "pm">(currentTab);
  const [amSteps, setAmSteps] = useState<SkinProductBase[]>(currentData.am);
  const [pmSteps, setPmSteps] = useState<SkinProductBase[]>(currentData.pm);

  const [recommendOpen, setRecommendOpen] = useState(true);
  const [selectedCat, setSelectedCat] = useState<CosmeticCategory>("전체");

  const saveMutation = useSaveRoutineMutation({ onClose });
  const handleSave = () => {
    saveMutation.mutate({
      routineAm: amSteps,
      routinePm: pmSteps,
    });
  };

  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 300);

  const amArr = suggestByField?.routineAm?.ingredients
    ? suggestByField.routineAm.ingredients
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];
  // const pmArr = suggestByField?.routinePm?.ingredients
  //   ? suggestByField.routinePm.ingredients
  //       .split(",")
  //       .map((s) => s.trim())
  //       .filter(Boolean)
  //   : [];
  const uniqueIngredients = Array.from(new Set([...amArr]));

  const { data: results = [], isLoading } =
    useProductSearchQuery(debouncedQuery);
  const { data: recommend = [], isLoading: recommendLoading } =
    useRecommendQuery(uniqueIngredients);

  const currentList = tab === "am" ? amSteps : pmSteps;

  const handleAddStep = (product: SkinProductBase) => {
    if (!product?.title) return;
    const setter = tab === "am" ? setAmSteps : setPmSteps;
    setter((prev) => {
      const exists = prev.some((item) => item.title === product.title);
      return exists ? prev : [...prev, product];
    });
  };

  const removeRoutineItem = (index: number) => {
    const setter = tab === "am" ? setAmSteps : setPmSteps;
    setter((prev) => prev.filter((_, i) => i !== index));
  };

  const moveRoutineItem = (index: number, direction: "up" | "down") => {
    const list = tab === "am" ? [...amSteps] : [...pmSteps];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= list.length) return;

    [list[index], list[targetIndex]] = [list[targetIndex], list[index]];
    if (tab === "am") setAmSteps(list);
    else setPmSteps(list);
  };

  return (
    <div className={styles.dialog} role="dialog" aria-modal="true">
      <button
        onClick={() => {
          console.log(uniqueIngredients);
        }}
      >
        gd
      </button>
      <div className={styles.modalTop}>
        <RoutineModalHeader
          tab={tab}
          amCount={amSteps.length}
          pmCount={pmSteps.length}
          currentCount={currentList.length}
          onTabChange={setTab}
          onClose={onClose}
        />

        <RoutineStepList
          steps={currentList}
          onMove={moveRoutineItem}
          onRemove={removeRoutineItem}
        />
      </div>

      <Recommend
        uniqueIngredients={uniqueIngredients}
        isLoading={recommendLoading}
        currentList={currentList}
        onQueryChange={setQuery}
        onAddStep={handleAddStep}
        recommend={recommend}
        onRecommendOpen={recommendOpen}
        onRecommendOpenChange={setRecommendOpen}
      />

      <ProductSearchSection
        query={query}
        selectedCat={selectedCat}
        results={results}
        isLoading={isLoading}
        currentList={currentList}
        onQueryChange={setQuery}
        onCategoryChange={setSelectedCat}
        onAddStep={handleAddStep}
        onRecommendOpen={recommendOpen}
        onRecommendOpenChange={setRecommendOpen}
      />

      <RoutineSaveButton
        isPending={saveMutation.isPending}
        onSave={handleSave}
      />
    </div>
  );
};

interface RoutineModalHeaderProps {
  tab: "am" | "pm";
  amCount: number;
  pmCount: number;
  currentCount: number;
  onTabChange: (tab: "am" | "pm") => void;
  onClose?: () => void;
}

const RoutineModalHeader: React.FC<RoutineModalHeaderProps> = ({
  tab,
  amCount,
  pmCount,
  currentCount,
  onTabChange,
  onClose,
}) => {
  return (
    <>
      <div className={styles.mh}>
        <h3>세안 루트 편집</h3>
        <button
          type="button"
          className={styles.x}
          onClick={onClose}
          aria-label="닫기"
        >
          ✕
        </button>
      </div>

      <div className={styles.tabs}>
        <button
          type="button"
          className={`${styles.tab} ${tab === "am" ? styles.on : ""}`}
          onClick={() => onTabChange("am")}
        >
          아침 세안 ({amCount})
        </button>
        <button
          type="button"
          className={`${styles.tab} ${tab === "pm" ? styles.on : ""}`}
          onClick={() => onTabChange("pm")}
        >
          저녁 세안 ({pmCount})
        </button>
      </div>

      <div className={styles.h}>
        <span>내 루트</span>
        <span>{currentCount}단계</span>
      </div>
    </>
  );
};

interface RoutineStepListProps {
  steps: SkinProductBase[];
  onMove: (index: number, direction: "up" | "down") => void;
  onRemove: (index: number) => void;
}

const RoutineStepList: React.FC<RoutineStepListProps> = ({
  steps,
  onMove,
  onRemove,
}) => {
  const listRef = useRef<HTMLUListElement>(null);
  const prevLengthRef = useRef(steps.length);

  useEffect(() => {
    const el = listRef.current;
    const prevLen = prevLengthRef.current;
    prevLengthRef.current = steps.length;

    if (el && steps.length > prevLen) {
      el.scrollTo({
        top: el.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [steps.length]);

  return (
    <ul ref={listRef} className={styles.mine}>
      {steps.length > 0 ? (
        steps.map((item, idx) => (
          <li key={`${item.title}-${idx}`}>
            <span className={styles.n}>{idx + 1}</span>
            <span className={styles.nm}>{item.title}</span>
            <span className={styles.ctl}>
              <button
                type="button"
                onClick={() => onMove(idx, "up")}
                aria-label="위로"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => onMove(idx, "down")}
                aria-label="아래로"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => onRemove(idx)}
                aria-label="삭제"
              >
                ✕
              </button>
            </span>
          </li>
        ))
      ) : (
        <li className={styles.none}>아래에서 제품을 검색해 추가해 보세요</li>
      )}
    </ul>
  );
};

interface RecommendProps {
  isLoading: boolean;
  currentList: SkinProductBase[];
  onQueryChange: (query: string) => void;
  onAddStep: (product: SkinProductBase) => void;
  uniqueIngredients: string[];
  recommend: SkinProductBase[];
  onRecommendOpen: boolean;
  onRecommendOpenChange: React.Dispatch<React.SetStateAction<boolean>>;
}

const Recommend: React.FC<RecommendProps> = ({
  isLoading,
  currentList,
  onQueryChange,
  onAddStep,
  uniqueIngredients,
  recommend,
  onRecommendOpen,
  onRecommendOpenChange,
}) => {
  const handleToggleRecommend = () => {
    onRecommendOpenChange((prev) => !prev);
  };

  return (
    <section className={styles.recommendWrap}>
      <div className={styles.recommendHeader}>
        <div>
          <p>이번 주 평가에서 추천한 성분</p>
          <span>피부를 진정시키고 장벽을 돕는 성분이에요</span>
        </div>
        <button
          type="button"
          className={styles.toggleBtn}
          onClick={handleToggleRecommend}
        >
          {onRecommendOpen ? "접기" : "펼치기"}
        </button>
      </div>

      <div className={styles.chips}>
        {uniqueIngredients.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => {
              onRecommendOpenChange(false);
              onQueryChange(c);
            }}
          >
            {c}
          </button>
        ))}
      </div>

      <div
        className={`${styles.collapsible} ${!onRecommendOpen ? styles.collapsed : ""}`}
        aria-hidden={!onRecommendOpen}
      >
        <div className={styles.collapsibleInner}>
          <ul
            className={`${styles.res} ${styles.fixedList}`}
            aria-busy={isLoading}
          >
            {isLoading ? (
              <li className={styles.emptyq}>추천 제품 불러오는 중...</li>
            ) : recommend.length > 0 ? (
              recommend.map((item: SkinProductBase) => {
                const isAlreadyAdded = currentList.some(
                  (product) => product.title === item.title,
                );

                return (
                  <li key={item.id || item.title} className={styles.resli}>
                    <button
                      type="button"
                      onClick={() =>
                        onAddStep({
                          title: item.title,
                          ingredients: item.ingredients,
                          category: item.category,
                        })
                      }
                      style={{ opacity: isAlreadyAdded ? 0.5 : 1 }}
                    >
                      <span className={styles.th}>
                        {item.image_url ? (
                          <Image
                            width={44}
                            height={44}
                            alt={item.title}
                            src={item.image_url}
                            style={{ objectFit: "cover" }}
                          />
                        ) : (
                          <span>{item.category?.[0] || "화"}</span>
                        )}
                      </span>
                      <span className={styles.nm}>
                        {item.title}
                        <small>
                          {item.brand} · {item.category}
                        </small>
                      </span>
                      <span className={styles.add}>
                        {isAlreadyAdded ? "추가됨" : "+ 추가"}
                      </span>
                    </button>
                  </li>
                );
              })
            ) : (
              <li className={styles.emptyq}>추천 성분에 맞는 제품이 없어요</li>
            )}
          </ul>
        </div>
      </div>
    </section>
  );
};

interface ProductSearchSectionProps {
  query: string;
  selectedCat: Category;
  results: SkinProductBase[];
  isLoading: boolean;
  currentList: SkinProductBase[];
  onQueryChange: (query: string) => void;
  onCategoryChange: (category: Category) => void;
  onAddStep: (product: SkinProductBase) => void;
  onRecommendOpen: boolean;
  onRecommendOpenChange: React.Dispatch<React.SetStateAction<boolean>>;
}

const ProductSearchSection: React.FC<ProductSearchSectionProps> = ({
  query,
  selectedCat,
  results,
  isLoading,
  currentList,
  onQueryChange,
  onCategoryChange,
  onAddStep,
  onRecommendOpen,
  onRecommendOpenChange,
}) => {
  const searchInputId = useId();
  const trimmedQuery = query.trim();

  const filteredResults = results.filter(
    (item: SkinProductBase) =>
      selectedCat === "전체" || item.category === selectedCat,
  );

  const [isOpen, setIsOpen] = useState(false);
  const [sel, setSel] = useState<Category>("크림");

  const handleCategoryMenuSubmit = () => {
    if (!trimmedQuery) return;
    onAddStep({
      title: trimmedQuery,
      category: sel,
    } as SkinProductBase);
    setIsOpen(false);
  };

  return (
    <div className={styles.searchWrap}>
      <div className={styles.sb}>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <input
          id={searchInputId}
          type="text"
          value={query}
          onFocus={() => onRecommendOpenChange(false)}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="제품명, 브랜드로 검색"
          autoComplete="off"
        />
        {query && (
          <button
            type="button"
            className={styles.clr}
            onClick={() => onQueryChange("")}
            aria-label="지우기"
          >
            ✕
          </button>
        )}
      </div>

      <div
        className={`${styles.collapsible} ${onRecommendOpen ? styles.collapsed : ""}`}
        aria-hidden={onRecommendOpen}
      >
        <div className={styles.collapsibleInner}>
          <div className={styles.chips}>
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                className={selectedCat === c ? styles.on : ""}
                onClick={() => onCategoryChange(c)}
              >
                {c}
              </button>
            ))}
          </div>

          <ul
            className={`${styles.res} ${styles.fixedList}`}
            aria-busy={isLoading}
          >
            {isLoading ? (
              <li className={styles.emptyq}>검색 중...</li>
            ) : filteredResults.length > 0 ? (
              filteredResults.map((item: SkinProductBase) => {
                const isAlreadyAdded = currentList.some(
                  (product) => product.title === item.title,
                );
                return (
                  <li key={item.id || item.title} className={styles.resli}>
                    <button
                      type="button"
                      onClick={() =>
                        onAddStep({
                          title: item.title,
                          ingredients: item.ingredients,
                          category: item.category,
                        })
                      }
                      style={{ opacity: isAlreadyAdded ? 0.5 : 1 }}
                    >
                      <span className={styles.th}>
                        {item.image_url ? (
                          <Image
                            width={44}
                            height={44}
                            alt={item.title}
                            src={item.image_url}
                            style={{ objectFit: "cover" }}
                          />
                        ) : (
                          <span>{item.category?.[0] || "화"}</span>
                        )}
                      </span>
                      <span className={styles.nm}>
                        {renderHighlightedText(item.title, query)}
                        <small>
                          {item.brand} · {item.category}
                        </small>
                      </span>
                      <span className={styles.add}>
                        {isAlreadyAdded ? "추가됨" : "+ 추가"}
                      </span>
                    </button>
                  </li>
                );
              })
            ) : trimmedQuery ? (
              <li className={styles.emptyq}>‘{query}’에 맞는 제품이 없어요</li>
            ) : (
              <li className={styles.emptyq}>
                검색어를 입력하거나 추천 성분을 선택해 보세요.
              </li>
            )}

            {trimmedQuery &&
              !results.some(
                (r: SkinProductBase) => r.title === trimmedQuery,
              ) && (
                <li className={styles.direct}>
                  <CategoryMenu
                    open={isOpen}
                    onClose={setIsOpen}
                    value={sel}
                    onSelect={setSel}
                    onSubmit={handleCategoryMenuSubmit}
                  />
                  <button type="button" onClick={() => setIsOpen(true)}>
                    <span
                      className={styles.th}
                      style={{ border: "1px dashed #7a8782" }}
                    >
                      ＋
                    </span>
                    <span className={styles.nm}>
                      ‘{trimmedQuery}’ 직접 추가
                      <small>목록에 없는 제품은 이름 그대로 저장돼요</small>
                    </span>
                    <span className={styles.add}>+ 추가</span>
                  </button>
                </li>
              )}
          </ul>
        </div>
      </div>

      <div className={styles.sr} aria-live="polite">
        {query ? "검색 결과 있음" : ""}
      </div>
    </div>
  );
};

interface RoutineSaveButtonProps {
  isPending: boolean;
  onSave: () => void;
}

const RoutineSaveButton: React.FC<RoutineSaveButtonProps> = ({
  isPending,
  onSave,
}) => {
  return (
    <button
      type="button"
      className={styles.saveBtn}
      onClick={onSave}
      disabled={isPending}
    >
      {isPending ? "저장 중..." : "루트 저장"}
    </button>
  );
};

export default RoutineEditModal;
