"use client";

import React, { useEffect, useMemo, useState } from "react";
import styles from "./selectProduct.module.css";
import { useReadProduct } from "../model/useSkinRecord";
import { useProducthQuery } from "@/shared/query/useProductQuery";
import { useSkin } from "@/entities/use/api/useUseingQuery";

export interface ReviewSelectableProduct {
  id: string;
  category: string;
  brand?: string;
  name: string;
  image_url?: string;
  usedDays: number;
  usageSummary: string;
  availableDateText?: string;
}

interface RoutineEntry {
  title: string;
  category?: string;
  image_url?: string;
  totalCount?: number;
  streakCount?: number;
  ingredients?: unknown[];
}

interface RoutineDataSource {
  routineAm?: RoutineEntry[];
  routinePm?: RoutineEntry[];
}

export interface RecommendProductItem {
  id?: number | string;
  title?: string;
  brand?: string;
  category?: string;
  image_url?: string;
  ingredients?: unknown;
  check?: boolean;
  created_at?: string;
  ad?: unknown;
}

interface ProductSelectSheetContentProps {
  products?: ReviewSelectableProduct[];
  initialSelectedId?: string | null;
  onClose?: () => void;
  onConfirm?: (product: ReviewSelectableProduct) => void;
}

const CATEGORIES = [
  "전체",
  "수분크림",
  "크림",
  "세럼",
  "선크림",
  "토너",
  "클렌저",
];
const MIN_DAYS_REQUIRED = 14;

const DefaultProductIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
    <rect x="6" y="7" width="12" height="13" rx="3" />
    <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
);

const LockSvgIcon: React.FC = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={styles.lockSvg}
  >
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
);

interface EmptyProductSectionProps {
  variant: "eligible" | "locked";
}

const EmptyProductSection: React.FC<EmptyProductSectionProps> = ({
  variant,
}) => {
  if (variant === "eligible") {
    return (
      <div className={styles.emptyBox}>
        <strong className={styles.emptyTitle}>
          후기를 쓸 수 있는 제품이 없어요
        </strong>
        <p className={styles.emptyDesc}>
          14일 이상 사용한 기록이 생기거나 검색·필터 조건을 바꿔 보세요.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.emptyBox}>
      <strong className={styles.emptyTitle}>
        아직 14일 미만인 제품이 없어요
      </strong>
      <p className={styles.emptyDesc}>
        조건에 맞는 대기 중인 제품이 표시되지 않았어요.
      </p>
    </div>
  );
};

// 1) routineAm + routinePm 에서 중복 없는 title 배열 추출
function extractUniqueRoutineTitles(rawData?: unknown): string[] {
  if (!rawData || typeof rawData !== "object") return [];

  const target = (
    Array.isArray(rawData) ? rawData[0] : rawData
  ) as RoutineDataSource;

  const routineAm = Array.isArray(target?.routineAm) ? target.routineAm : [];
  const routinePm = Array.isArray(target?.routinePm) ? target.routinePm : [];

  const titleSet = new Set<string>();
  for (const entry of [...routineAm, ...routinePm]) {
    if (typeof entry?.title === "string" && entry.title.trim()) {
      titleSet.add(entry.title.trim());
    }
  }

  return Array.from(titleSet);
}

// 2) routineAm/Pm(max totalCount) + recommend(title 매칭으로 image_url, category, brand) 합치기
function mergeRoutineAndRecommendProducts(
  rawData?: unknown,
  recommendList?: unknown,
): ReviewSelectableProduct[] {
  if (!rawData || typeof rawData !== "object") return [];

  const target = (
    Array.isArray(rawData) ? rawData[0] : rawData
  ) as RoutineDataSource;

  const routineAm = Array.isArray(target?.routineAm) ? target.routineAm : [];
  const routinePm = Array.isArray(target?.routinePm) ? target.routinePm : [];

  // recommend 배열 -> title 기준 Map
  const recommendByTitle = new Map<string, RecommendProductItem>();
  if (Array.isArray(recommendList)) {
    for (const raw of recommendList) {
      if (!raw || typeof raw !== "object") continue;
      const rec = raw as RecommendProductItem;
      const key = rec.title?.trim();
      if (key && !recommendByTitle.has(key)) {
        recommendByTitle.set(key, rec);
      }
    }
  }

  // AM / PM 중복 title 병합 (totalCount, streakCount 중 큰 값 사용)
  const mergedMap = new Map<
    string,
    {
      title: string;
      category: string;
      brand?: string;
      image_url?: string;
      maxTotalCount: number;
      maxStreakCount: number;
    }
  >();

  for (const entry of [...routineAm, ...routinePm]) {
    if (!entry?.title) continue;

    const key = entry.title.trim();
    const matchedRec = recommendByTitle.get(key);

    const resolvedImageUrl =
      matchedRec?.image_url?.trim() || entry.image_url?.trim() || "";
    const resolvedCategory =
      matchedRec?.category?.trim() || entry.category?.trim() || "기타";
    const resolvedBrand = matchedRec?.brand?.trim() || undefined;

    const count = Number(entry.totalCount ?? 0);
    const streak = Number(entry.streakCount ?? 0);
    const existing = mergedMap.get(key);

    if (!existing) {
      mergedMap.set(key, {
        title: key,
        category: resolvedCategory,
        brand: resolvedBrand,
        image_url: resolvedImageUrl || undefined,
        maxTotalCount: count,
        maxStreakCount: streak,
      });
    } else {
      mergedMap.set(key, {
        title: existing.title,
        category:
          matchedRec?.category?.trim() ||
          entry.category?.trim() ||
          existing.category ||
          "기타",
        brand: existing.brand || resolvedBrand,
        image_url: existing.image_url || resolvedImageUrl || undefined,
        maxTotalCount: Math.max(existing.maxTotalCount, count),
        maxStreakCount: Math.max(existing.maxStreakCount, streak),
      });
    }
  }

  return Array.from(mergedMap.values())
    .sort((a, b) => b.maxTotalCount - a.maxTotalCount)
    .map((item, index) => {
      const usedDays = item.maxTotalCount;
      const isEligible = usedDays >= MIN_DAYS_REQUIRED;
      const remainDays = Math.max(0, MIN_DAYS_REQUIRED - usedDays);

      return {
        id: `prod-${index}-${item.title}`,
        category: item.category,
        brand: item.brand,
        name: item.title,
        image_url: item.image_url,
        usedDays,
        usageSummary: isEligible
          ? item.maxStreakCount > 0
            ? `${usedDays}일 사용 · 연속 ${item.maxStreakCount}일`
            : `${usedDays}일 사용`
          : `${usedDays} / ${MIN_DAYS_REQUIRED}일`,
        availableDateText: isEligible
          ? undefined
          : `${remainDays}일 더 사용하면 후기를 쓸 수 있어요`,
      };
    });
}

export const ProductSelectSheetContent: React.FC<
  ProductSelectSheetContentProps
> = ({
  products: externalProducts,
  initialSelectedId = null,
  onClose,
  onConfirm,
}) => {
  const { data } = useSkin();
  const routineTitles = useMemo(() => extractUniqueRoutineTitles(data), [data]);
  const { data: recommend = [] } = useProducthQuery(routineTitles);

  const resolvedProducts = useMemo(() => {
    if (externalProducts) return externalProducts;
    return mergeRoutineAndRecommendProducts(data, recommend);
  }, [externalProducts, data, recommend]);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("전체");

  const eligibleProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return resolvedProducts
      .filter((p) => p.usedDays >= MIN_DAYS_REQUIRED)
      .filter((p) =>
        selectedCategory === "전체" ? true : p.category === selectedCategory,
      )
      .filter((p) =>
        q
          ? p.name.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            (p.brand ?? "").toLowerCase().includes(q)
          : true,
      );
  }, [resolvedProducts, searchQuery, selectedCategory]);

  const lockedProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return resolvedProducts
      .filter((p) => p.usedDays < MIN_DAYS_REQUIRED)
      .filter((p) =>
        selectedCategory === "전체" ? true : p.category === selectedCategory,
      )
      .filter((p) =>
        q
          ? p.name.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            (p.brand ?? "").toLowerCase().includes(q)
          : true,
      );
  }, [resolvedProducts, searchQuery, selectedCategory]);

  const [selectedId, setSelectedId] = useState<string | null>(
    initialSelectedId,
  );

  useEffect(() => {
    if (eligibleProducts.length === 0) {
      setSelectedId(null);
      return;
    }
    const stillExists = eligibleProducts.some((p) => p.id === selectedId);
    if (!stillExists) {
      const initialMatch = eligibleProducts.find(
        (p) => p.id === initialSelectedId,
      );
      setSelectedId(initialMatch ? initialMatch.id : eligibleProducts[0].id);
    }
  }, [eligibleProducts, initialSelectedId, selectedId]);

  const selectedProduct = useMemo(
    () => eligibleProducts.find((p) => p.id === selectedId) ?? null,
    [eligibleProducts, selectedId],
  );

  return (
    <div className={styles.sheet}>
      {/* 상단 핸들 & 헤더 */}
      <div className={styles.handleWrap}>
        <span className={styles.handle} />
      </div>

      <div className={styles.header}>
        <h2 className={styles.title}>후기를 쓸 제품 고르기</h2>
        <button
          type="button"
          className={styles.closeBtn}
          aria-label="닫기"
          onClick={onClose}
        >
          ✕
        </button>
      </div>

      {/* 본문 스크롤 영역 */}
      <div className={styles.scrollBody}>
        {/* 14일 기준 안내 배너 */}
        <div className={styles.infoBanner}>
          <span className={styles.infoIcon} aria-hidden="true">
            i
          </span>
          <p className={styles.infoText}>
            내 기록에서 <strong>14일 이상</strong> 사용한 제품만 후기를 쓸 수
            있어요. 충분히 써 본 경험이 더 도움이 돼요
          </p>
        </div>

        {/* 검색창 */}
        <div className={styles.searchBox}>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="제품 이름 검색"
            className={styles.searchInput}
          />
        </div>

        {/* 섹션 1: 후기를 쓸 수 있어요 */}
        <section className={styles.section}>
          <div className={styles.categoryBar}>
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  className={`${styles.categoryChip} ${
                    active ? styles.categoryChipActive : ""
                  }`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              );
            })}
          </div>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTitle}>
              후기를 쓸 수 있어요 · {eligibleProducts.length}
            </span>
            <span className={styles.sectionSort}>사용한 기간 순</span>
          </div>

          {eligibleProducts.length === 0 ? (
            <EmptyProductSection variant="eligible" />
          ) : (
            <div className={styles.cardList}>
              {eligibleProducts.map((item) => {
                const isSelected = item.id === selectedProduct?.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`${styles.eligibleCard} ${
                      isSelected ? styles.eligibleCardSelected : ""
                    }`}
                  >
                    <div className={styles.thumbBox}>
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className={styles.thumbImg}
                        />
                      ) : (
                        <DefaultProductIcon />
                      )}
                    </div>

                    <div className={styles.cardInfo}>
                      <span className={styles.cardCategory}>
                        {item.category}
                      </span>
                      <strong className={styles.cardName}>{item.name}</strong>
                      <span className={styles.cardMeta}>
                        {item.usageSummary}
                      </span>
                    </div>

                    <span
                      className={`${styles.radioCircle} ${
                        isSelected ? styles.radioCircleSelected : ""
                      }`}
                    >
                      {isSelected && <span className={styles.radioDot} />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* 섹션 2: 아직 쓸 수 없어요 (14일 미만) */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTitleMuted}>
              아직 쓸 수 없어요 · {lockedProducts.length}
            </span>
            <span className={styles.sectionHint}>14일 이상 쓰면 열려요</span>
          </div>

          <div className={styles.encourageRow}>
            <span className={styles.encourageAvatar} aria-hidden="true">
              🐶
            </span>
            <span className={styles.encourageText}>
              조금만 더 써 보고 남겨요. 곧 후기를 쓸 수 있어요!
            </span>
          </div>

          {lockedProducts.length === 0 ? (
            <EmptyProductSection variant="locked" />
          ) : (
            <div className={styles.cardList}>
              {lockedProducts.map((item) => {
                const progressPercent = Math.min(
                  100,
                  Math.round((item.usedDays / MIN_DAYS_REQUIRED) * 100),
                );
                return (
                  <div key={item.id} className={styles.lockedCard}>
                    <div className={styles.thumbBoxMuted}>
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className={styles.thumbImgMuted}
                        />
                      ) : (
                        <DefaultProductIcon />
                      )}
                    </div>

                    <div className={styles.lockedInfo}>
                      <span className={styles.lockedCategory}>
                        {item.category}
                      </span>
                      <strong className={styles.lockedName}>{item.name}</strong>

                      <div className={styles.progressWrap}>
                        <div className={styles.progressTrack}>
                          <div
                            className={styles.progressFill}
                            style={{ width: `${progressPercent}%` }}
                          />
                        </div>
                        <span className={styles.progressCount}>
                          {item.usedDays} / {MIN_DAYS_REQUIRED}일
                        </span>
                      </div>

                      {item.availableDateText && (
                        <span className={styles.availableText}>
                          {item.availableDateText}
                        </span>
                      )}
                    </div>

                    <span className={styles.lockIcon} aria-hidden="true">
                      <LockSvgIcon />
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* 하단 CTA 버튼 */}
      <footer className={styles.footer}>
        <button
          type="button"
          disabled={!selectedProduct}
          className={styles.confirmBtn}
          onClick={() => selectedProduct && onConfirm?.(selectedProduct)}
        >
          {selectedProduct
            ? `${selectedProduct.name} 선택하기`
            : "제품을 선택해 주세요"}
        </button>
      </footer>
    </div>
  );
};
