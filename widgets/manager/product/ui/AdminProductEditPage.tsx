"use client";

import React, { useEffect, useMemo, useState } from "react";
import styles from "./AdminProductEditPage.module.css";
import { addProduct } from "@/entities/skin-record/api/editProduct";
import { useReadProduct } from "../model/useReadProduct";

export interface CosmeticProductAdminItem {
  id: string | number;
  title: string;
  brand: string;
  category: string;
  image_url: string;
  ingredients: string[] | string;
  ad: boolean;
  check: boolean;
}

export interface ProductInput {
  id?: string | number;
  title: string;
  brand: string;
  category: string;
  image_url: string;
  ingredients: string[] | string;
  ad: boolean;
  check: boolean;
}

const CATEGORY_OPTIONS = [
  "클렌저",
  "토너",
  "세럼",
  "크림",
  "선크림",
  "마스크/팩",
  "기타",
];

function normalizeIngredientsInput(ingredients: string[] | string): string {
  if (Array.isArray(ingredients)) {
    return ingredients.join(", ");
  }
  return ingredients ?? "";
}

function parseIngredientsList(raw: string): string[] {
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function extractUncheckedProducts(raw: unknown): CosmeticProductAdminItem[] {
  if (!raw) return [];
  const rows = Array.isArray(raw) ? raw : [raw];

  return rows
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item && typeof item === "object") &&
        Boolean((item as Record<string, unknown>).check) === false,
    )
    .map((item, idx) => ({
      id: (item.id as string | number) ?? idx + 1,
      title: String(item.title ?? ""),
      brand: String(item.brand ?? ""),
      category: String(item.category ?? CATEGORY_OPTIONS[0]),
      image_url: String(item.image_url ?? ""),
      ingredients: (item.ingredients as string[] | string) ?? [],
      ad: Boolean(item.ad),
      check: false,
    }));
}

export const AdminProductEditPage: React.FC = () => {
  const { data: product, isLoading: isQueryLoading } = useReadProduct();

  const [products, setProducts] = useState<CosmeticProductAdminItem[]>([]);
  const [searchText, setSearchText] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("전체");
  const [statusFilter, setStatusFilter] = useState<"all" | "ad">("all");

  const [selectedId, setSelectedId] = useState<string | number | null>(null);
  const [title, setTitle] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState<string>(CATEGORY_OPTIONS[0]);
  const [imageUrl, setImageUrl] = useState("");
  const [ingredientsText, setIngredientsText] = useState("");
  const [ad, setAd] = useState(false);
  const [check, setCheck] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const loadProductToForm = (item: CosmeticProductAdminItem) => {
    setSelectedId(item.id);
    setTitle(item.title);
    setBrand(item.brand);
    setCategory(item.category || CATEGORY_OPTIONS[0]);
    setImageUrl(item.image_url || "");
    setIngredientsText(normalizeIngredientsInput(item.ingredients));
    setAd(Boolean(item.ad));
    setCheck(Boolean(item.check));
    setSavedNotice(null);
  };

  // product 기반으로 check === false 순으로 수정 리스트 구성
  useEffect(() => {
    const uncheckedList = extractUncheckedProducts(product);
    setProducts(uncheckedList);

    if (uncheckedList.length > 0) {
      loadProductToForm(uncheckedList[0]);
    } else {
      setSelectedId(null);
    }
  }, [product]);

  const handleCreateNew = () => {
    const newId = Date.now();
    const newItem: CosmeticProductAdminItem = {
      id: newId,
      title: "새 화장품 상품",
      brand: "",
      category: CATEGORY_OPTIONS[0],
      image_url: "",
      ingredients: [],
      ad: false,
      check: false,
    };
    setProducts((prev) => [newItem, ...prev]);
    loadProductToForm(newItem);
  };

  const filteredProducts = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return products.filter((item) => {
      if (item.check !== false) return false;
      if (categoryFilter !== "전체" && item.category !== categoryFilter) {
        return false;
      }
      if (statusFilter === "ad" && !item.ad) return false;

      if (!q) return true;
      const ingJoined = normalizeIngredientsInput(
        item.ingredients,
      ).toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        ingJoined.includes(q)
      );
    });
  }, [products, searchText, categoryFilter, statusFilter]);

  const parsedIngredients = useMemo(
    () => parseIngredientsList(ingredientsText),
    [ingredientsText],
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedId === null) return;

    const inputPayload: ProductInput = {
      id: selectedId,
      title: title.trim(),
      brand: brand.trim(),
      category,
      image_url: imageUrl.trim(),
      ingredients: parsedIngredients,
      ad,
      check,
    };

    try {
      setIsSaving(true);
      setSavedNotice(null);

      const res = await addProduct(inputPayload as never);
      if (!res?.success) {
        setSavedNotice(res?.error || "저장에 실패했습니다.");
        return;
      }

      const savedItem: CosmeticProductAdminItem = {
        ...inputPayload,
        id:
          (res.data as { id?: string | number } | undefined)?.id ?? selectedId,
      };

      // check가 true가 되면 수정 리스트에서 제거하고 다음 미검수 상품 선택
      if (savedItem.check) {
        const nextList = products.filter((item) => item.id !== selectedId);
        setProducts(nextList);
        if (nextList.length > 0) {
          loadProductToForm(nextList[0]);
        } else {
          setSelectedId(null);
        }
      } else {
        setProducts((prev) =>
          prev.map((item) => (item.id === selectedId ? savedItem : item)),
        );
        setSelectedId(savedItem.id);
      }

      setSavedNotice("저장되었습니다.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className={styles.page}>
      <button
        type="button"
        onClick={() => {
          console.log(product);
        }}
      >
        gd
      </button>

      <header className={styles.topBar}>
        <div>
          <h1 className={styles.pageTitle}>
            화장품 상품 수정 목록 (check: false)
          </h1>
          <p className={styles.pageDesc}>
            검수 미완료(`check: false`) 상품만 불러와 수정하고 저장합니다.
          </p>
        </div>
        <button
          type="button"
          className={styles.secondaryBtn}
          onClick={handleCreateNew}
        >
          + 새 상품 추가
        </button>
      </header>

      <section className={styles.filterBar}>
        <input
          type="search"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="상품명, 브랜드, 성분으로 검색..."
          className={styles.searchInput}
        />

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className={styles.selectInput}
          aria-label="카테고리 필터"
        >
          <option value="전체">전체 카테고리</option>
          {CATEGORY_OPTIONS.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <div className={styles.statusTabs}>
          <button
            type="button"
            className={`${styles.filterChip} ${
              statusFilter === "all" ? styles.filterChipActive : ""
            }`}
            onClick={() => setStatusFilter("all")}
          >
            미검수 전체
          </button>
          <button
            type="button"
            className={`${styles.filterChip} ${
              statusFilter === "ad" ? styles.filterChipActive : ""
            }`}
            onClick={() => setStatusFilter("ad")}
          >
            광고(ad)
          </button>
        </div>
      </section>

      <div className={styles.workspace}>
        <aside className={styles.listPane}>
          <div className={styles.listHeader}>
            <span>수정 대상 {filteredProducts.length}개</span>
          </div>

          <ul className={styles.productList}>
            {isQueryLoading ? (
              <li className={styles.emptyList}>상품 불러오는 중...</li>
            ) : filteredProducts.length === 0 ? (
              <li className={styles.emptyList}>
                수정할 상품(`check: false`)이 없어요.
              </li>
            ) : (
              filteredProducts.map((item) => {
                const isActive = item.id === selectedId;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => loadProductToForm(item)}
                      className={`${styles.productRow} ${
                        isActive ? styles.productRowActive : ""
                      }`}
                    >
                      <div className={styles.rowThumb}>
                        {item.image_url ? (
                          <img src={item.image_url} alt={item.title} />
                        ) : (
                          <span>{item.category?.[0] || "화"}</span>
                        )}
                      </div>

                      <div className={styles.rowBody}>
                        <div className={styles.rowTopMeta}>
                          <span className={styles.catBadge}>
                            {item.category}
                          </span>
                          {item.ad && (
                            <span className={styles.adBadge}>AD</span>
                          )}
                          <span
                            className={`${styles.checkBadge} ${styles.checkPending}`}
                          >
                            미확인
                          </span>
                        </div>
                        <strong className={styles.rowTitle}>
                          {item.title || "(제목 없음)"}
                        </strong>
                        <span className={styles.rowBrand}>
                          {item.brand || "브랜드 미입력"}
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </aside>

        <form className={styles.editorPane} onSubmit={handleSave}>
          {selectedId === null ? (
            <div className={styles.emptyEditor}>
              수정할 상품을 선택하거나 새 상품을 추가해 주세요.
            </div>
          ) : (
            <>
              <div className={styles.editorHeader}>
                <h2 className={styles.editorTitle}>상세 정보 수정</h2>
                {savedNotice && (
                  <span className={styles.savedBadge}>{savedNotice}</span>
                )}
              </div>

              <div className={styles.toggleGrid}>
                <label className={styles.toggleCard}>
                  <div>
                    <strong>검수 완료 (check)</strong>
                    <span>체크 후 저장하면 수정 목록에서 완료 처리</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={check}
                    onChange={(e) => setCheck(e.target.checked)}
                  />
                </label>

                <label className={styles.toggleCard}>
                  <div>
                    <strong>광고 표시 (ad)</strong>
                    <span>광고/제휴 상품 여부 플래그</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={ad}
                    onChange={(e) => setAd(e.target.checked)}
                  />
                </label>
              </div>

              <div className={styles.twoCol}>
                <div className={styles.fieldGroup}>
                  <label className={styles.label} htmlFor="admin-title">
                    상품명 (title)
                  </label>
                  <input
                    id="admin-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="예: 어성초 진정 수분 크림"
                    className={styles.input}
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.label} htmlFor="admin-brand">
                    브랜드 (brand)
                  </label>
                  <input
                    id="admin-brand"
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="예: 아누아"
                    className={styles.input}
                  />
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <span className={styles.label}>카테고리 (category)</span>
                <div className={styles.categoryPicker}>
                  {CATEGORY_OPTIONS.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`${styles.catChoice} ${
                        category === cat ? styles.catChoiceActive : ""
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.label} htmlFor="admin-image-url">
                  이미지 URL (image_url)
                </label>
                <div className={styles.imageEditRow}>
                  <div className={styles.previewBox}>
                    {imageUrl ? (
                      <img src={imageUrl} alt="미리보기" />
                    ) : (
                      <span>이미지 없음</span>
                    )}
                  </div>
                  <input
                    id="admin-image-url"
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://..."
                    className={styles.input}
                  />
                </div>
              </div>

              <div className={styles.fieldGroup}>
                <div className={styles.labelRow}>
                  <label className={styles.label} htmlFor="admin-ingredients">
                    전성분 (ingredients)
                  </label>
                  <span className={styles.hint}>
                    쉼표(,)로 구분해 입력하세요 ({parsedIngredients.length}개)
                  </span>
                </div>
                <textarea
                  id="admin-ingredients"
                  rows={4}
                  value={ingredientsText}
                  onChange={(e) => setIngredientsText(e.target.value)}
                  placeholder="정제수, 병풀추출물, 나이아신아마이드, 판테놀..."
                  className={styles.textarea}
                />
                {parsedIngredients.length > 0 && (
                  <div className={styles.ingredientChips}>
                    {parsedIngredients.map((ing, idx) => (
                      <span key={`${ing}-${idx}`} className={styles.ingChip}>
                        {ing}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className={styles.editorFooter}>
                <button
                  type="button"
                  className={styles.resetBtn}
                  onClick={() => {
                    const original = products.find((p) => p.id === selectedId);
                    if (original) loadProductToForm(original);
                  }}
                >
                  되돌리기
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className={styles.saveBtn}
                >
                  {isSaving ? "저장 중..." : "변경사항 저장"}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
};
