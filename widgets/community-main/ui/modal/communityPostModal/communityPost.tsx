"use client";

import React, { useMemo, useRef, useState } from "react";
import styles from "./communityPost.module.css";
import { useModalStack } from "@/app/provider/modal-context";
import { MODAL_KEYS } from "@/shared/lib/modalkeys";
import { ProductSelectSheetContent } from "./selectProduct";

export type PostKind = "후기" | "질문" | "팁";
export type VisibilityScope = "public" | "similar";

export interface SelectedProduct {
  id: string;
  category: string;
  name: string;
  usageMeta?: string; // 예: "42일 사용 · 연속 5일"
}

export interface ReviewTagOption {
  id: string;
  label: string;
  tone: "positive" | "negative";
}

export interface LinkedRecordPreview {
  usageDays: string;
  avgScore: string;
  skinSummary: string;
  hasSkinPhoto: boolean;
}

export interface CommunityPostSubmitPayload {
  kind: PostKind;
  product: SelectedProduct | null;
  selectedTags: string[];
  title: string;
  content: string;
  photos: { id: string; url: string }[];
  autoBlurFace: boolean;
  linkRecord: boolean;
  recordFields: {
    usageDays: boolean;
    avgScore: boolean;
    skinSummary: boolean;
    skinPhoto: boolean;
  };
  hasAffiliateLink: boolean;
  affiliateUrl: string;
  visibility: VisibilityScope;
}

interface CommunityPostFormContentProps {
  onClose?: () => void;
  onTempSave?: (payload: CommunityPostSubmitPayload) => void;
  onSubmit?: (payload: CommunityPostSubmitPayload) => void;
  onChangeProductClick?: () => void;
  initialProduct?: SelectedProduct | null;
  recentProducts?: SelectedProduct[];
  recordData?: LinkedRecordPreview;
  lastSavedText?: string;
}

const REVIEW_TAGS: ReviewTagOption[] = [
  { id: "moist", label: "보습 좋아요", tone: "positive" },
  { id: "absorb", label: "흡수 빨라요", tone: "positive" },
  { id: "mild", label: "순해요", tone: "positive" },
  { id: "sticky", label: "끈적여요", tone: "negative" },
  { id: "scent", label: "향이 강해요", tone: "negative" },
  { id: "value", label: "가성비 좋아요", tone: "positive" },
];

const DEFAULT_RECENT_PRODUCTS: SelectedProduct[] = [
  {
    id: "p-toner",
    category: "토너",
    name: "시카 토너",
    usageMeta: "18일 사용",
  },
  {
    id: "p-sun",
    category: "선크림",
    name: "저자극 선크림",
    usageMeta: "25일 사용",
  },
  {
    id: "p-cleanser",
    category: "클렌저",
    name: "약산성 클렌저",
    usageMeta: "30일 사용",
  },
];

const DEFAULT_RECORD: LinkedRecordPreview = {
  usageDays: "42일",
  avgScore: "3.1점",
  skinSummary: "복합성 · 트러블",
  hasSkinPhoto: false,
};

export const CommunityPostFormContent: React.FC<
  CommunityPostFormContentProps
> = ({
  onClose,
  onTempSave,
  onSubmit,
  onChangeProductClick,
  initialProduct = null,
  recentProducts = DEFAULT_RECENT_PRODUCTS,
  recordData = DEFAULT_RECORD,
  lastSavedText = "임시저장됨 · 오후 4:46",
}) => {
  const [kind, setKind] = useState<PostKind>("후기");
  const [selectedProduct, setSelectedProduct] =
    useState<SelectedProduct | null>(initialProduct);
  const [selectedTags, setSelectedTags] = useState<string[]>([
    "보습 좋아요",
    "흡수 빨라요",
  ]);
  const [title, setTitle] = useState("건조한 오후에 덜 당겨요");
  const [content, setContent] = useState(
    "쓴 지 한 달 정도 됐는데 오후에 건조한 날에도 덜 당겨요. 턱 트러블이 완전히 치료됐어요!",
  );

  const [photos, setPhotos] = useState<{ id: string; url: string }[]>([
    { id: "sample-1", url: "" },
  ]);
  const [autoBlurFace, setAutoBlurFace] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [linkRecord, setLinkRecord] = useState(true);
  const [recordFields, setRecordFields] = useState({
    usageDays: true,
    avgScore: true,
    skinSummary: true,
    skinPhoto: false,
  });

  const [hasAffiliateLink, setHasAffiliateLink] = useState(true);
  const [affiliateUrl, setAffiliateUrl] = useState(
    "https://link.example.com/cream-42",
  );
  const [visibility, setVisibility] = useState<VisibilityScope>("public");

  // 의학적 단정 표현 감지 ("치료됐어요" 등)
  const hasMedicalClaim = useMemo(
    () => /치료됐어요|완치|치료됩니다/.test(content),
    [content],
  );

  const handleReplaceMedicalText = () => {
    setContent((prev) =>
      prev
        .replace(/치료됐어요/g, "좋아졌어요")
        .replace(/완치/g, "개선")
        .replace(/치료됩니다/g, "도움이 됐어요"),
    );
  };

  const toggleTag = (label: string) => {
    setSelectedTags((prev) =>
      prev.includes(label) ? prev.filter((t) => t !== label) : [...prev, label],
    );
  };

  const handleAddPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const remain = 5 - photos.length;
    const next = files.slice(0, remain).map((file, idx) => ({
      id: `${Date.now()}-${idx}`,
      url: URL.createObjectURL(file),
    }));

    setPhotos((prev) => [...prev, ...next]);
    e.target.value = "";
  };

  const handleRemovePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const handleAddProductClick = () => {
    if (onChangeProductClick) {
      onChangeProductClick();
      return;
    }
    // 외부 선택 모달/핸들러가 없을 때 첫 번째 추천 제품으로 바로 추가할 수 있게 대비
    setSelectedProduct(recentProducts[0] ?? null);
  };

  const requiredCompletedCount = useMemo(() => {
    let count = 0;
    if (selectedProduct) count += 1;
    if (title.trim().length > 0) count += 1;
    if (content.trim().length > 0) count += 1;
    return count;
  }, [selectedProduct, title, content]);

  const isSubmitReady = requiredCompletedCount === 3;

  const { openModal, closeModal } = useModalStack();

  const handlePostModalClick = () => {
    openModal(MODAL_KEYS.SELECT_PRODUCT_MODAL, <ProductSelectSheetContent />);
  };

  const buildPayload = (): CommunityPostSubmitPayload => ({
    kind,
    product: selectedProduct,
    selectedTags,
    title: title.trim(),
    content: content.trim(),
    photos,
    autoBlurFace,
    linkRecord,
    recordFields,
    hasAffiliateLink,
    affiliateUrl: hasAffiliateLink ? affiliateUrl.trim() : "",
    visibility,
  });

  return (
    <div className={styles.container}>
      {/* 1. 상단 헤더 */}

      {/* 2. 본문 영역 */}
      <div className={styles.body}>
        {/* 상단 탭: 후기 / 질문 / 팁 */}
        <div className={styles.segmentedTabs} role="tablist">
          {(["후기", "질문", "팁"] as PostKind[]).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={kind === tab}
              className={`${styles.segTab} ${kind === tab ? styles.segTabActive : ""}`}
              onClick={() => setKind(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* 카드 1: 어떤 제품이에요? */}
        <section className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={styles.titleWithBadge}>
              <span className={styles.cardTitle}>어떤 제품이에요?</span>
              <span className={styles.requiredBadge}>필수</span>
            </div>
            <span className={styles.cardSubNote}>
              {selectedProduct ? "선택된 제품" : "제품을 추가해 주세요"}
            </span>
          </div>

          {selectedProduct ? (
            <div className={styles.selectedProductBox}>
              <div className={styles.productThumb} aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <rect x="6" y="7" width="12" height="13" rx="3" />
                  <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                </svg>
              </div>
              <div className={styles.productInfo}>
                <span className={styles.productCategory}>
                  {selectedProduct.category}
                </span>
                <strong className={styles.productName}>
                  {selectedProduct.name}
                </strong>
                {selectedProduct.usageMeta && (
                  <span className={styles.productMeta}>
                    {selectedProduct.usageMeta}
                  </span>
                )}
              </div>
              <button
                type="button"
                className={styles.changeBtn}
                onClick={handleAddProductClick}
              >
                변경
              </button>
              <button
                type="button"
                className={styles.changeBtn}
                onClick={() => setSelectedProduct(null)}
              >
                해제
              </button>
            </div>
          ) : (
            <button
              type="button"
              className={styles.addProductBox}
              onClick={handlePostModalClick}
            >
              <span className={styles.addProductPlus}>+</span>
              <span className={styles.addProductLabel}>상품 추가</span>
            </button>
          )}

          <div className={styles.recentSection}>
            <span className={styles.recentLabel}>최근 쓴 제품</span>
            <div className={styles.recentChips}>
              {recentProducts.map((prod) => (
                <button
                  key={prod.id}
                  type="button"
                  className={`${styles.recentChip} ${
                    selectedProduct?.id === prod.id
                      ? styles.recentChipActive
                      : ""
                  }`}
                  onClick={() => setSelectedProduct(prod)}
                >
                  {prod.name}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 카드 2: 써 보니 어땠어요? */}
        <section className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.cardTitle}>써 보니 어땠어요?</span>
            <span className={styles.cardSubNote}>여러 개 선택</span>
          </div>

          <div className={styles.tagGrid}>
            {REVIEW_TAGS.map((tag) => {
              const isSelected = selectedTags.includes(tag.label);
              const isNegative = tag.tone === "negative";
              return (
                <button
                  key={tag.id}
                  type="button"
                  aria-pressed={isSelected}
                  className={`${styles.reviewTag} ${
                    isSelected
                      ? styles.reviewTagSelected
                      : isNegative
                        ? styles.reviewTagNegative
                        : ""
                  }`}
                  onClick={() => toggleTag(tag.label)}
                >
                  {isSelected && <span className={styles.checkMark}>✓</span>}
                  {tag.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* 카드 3: 제목 & 내용 */}
        <section className={styles.card}>
          <div className={styles.fieldBlock}>
            <div className={styles.cardHeader}>
              <div className={styles.titleWithBadge}>
                <span className={styles.cardTitle}>제목</span>
                <span className={styles.requiredBadge}>필수</span>
              </div>
              <span className={styles.charCount}>{title.length} / 40</span>
            </div>
            <input
              type="text"
              maxLength={40}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="제목을 입력해 주세요"
              className={styles.titleInput}
            />
          </div>

          <div className={styles.fieldBlock}>
            <div className={styles.cardHeader}>
              <div className={styles.titleWithBadge}>
                <span className={styles.cardTitle}>내용</span>
                <span className={styles.requiredBadge}>필수</span>
              </div>
              <span className={styles.charCount}>{content.length} / 1000</span>
            </div>

            <div className={styles.guideBanner}>
              <span className={styles.guideAvatar} aria-hidden="true">
                🐶
              </span>
              <span className={styles.guideText}>
                언제부터 썼는지, 어떤 변화가 있었는지 적으면 도움이 돼요
              </span>
            </div>

            <textarea
              maxLength={1000}
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="사용 기간과 피부 변화를 자유롭게 적어주세요"
              className={styles.contentTextarea}
            />

            {hasMedicalClaim && (
              <div className={styles.warningBox}>
                <p className={styles.warningText}>
                  <span aria-hidden="true">💡 </span>
                  ‘치료됐어요’는 의학적 효과를 단정하는 표현이에요.
                  ‘좋아졌어요’처럼 내 경험으로 바꿔 보세요.
                </p>
                <button
                  type="button"
                  className={styles.replaceBtn}
                  onClick={handleReplaceMedicalText}
                >
                  바꾸기
                </button>
              </div>
            )}
          </div>
        </section>

        {/* 카드 4: 사진 */}
        <section className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.cardTitle}>사진</span>
            <span className={styles.charCount}>
              <b className={styles.mintText}>{photos.length}</b> / 5
            </span>
          </div>

          <div className={styles.photoRow}>
            {photos.map((photo) => (
              <div key={photo.id} className={styles.photoItem}>
                {photo.url ? (
                  <img
                    src={photo.url}
                    alt="첨부 사진"
                    className={styles.photoImg}
                  />
                ) : (
                  <div className={styles.photoPlaceholder} />
                )}
                <button
                  type="button"
                  className={styles.photoRemoveBtn}
                  aria-label="사진 삭제"
                  onClick={() => handleRemovePhoto(photo.id)}
                >
                  ✕
                </button>
              </div>
            ))}

            {photos.length < 5 && (
              <button
                type="button"
                className={styles.photoAddBtn}
                aria-label="사진 추가"
                onClick={() => fileInputRef.current?.click()}
              >
                +
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={handleAddPhoto}
            />
          </div>

          <div className={styles.toggleRow}>
            <div className={styles.toggleInfo}>
              <strong className={styles.toggleTitle}>
                얼굴 자동으로 흐리게
              </strong>
              <span className={styles.toggleDesc}>
                얼굴이 나온 사진은 공개돼요. 켜 두면 가려서 올라가요
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={autoBlurFace}
              className={`${styles.switch} ${autoBlurFace ? styles.switchOn : ""}`}
              onClick={() => setAutoBlurFace((prev) => !prev)}
            >
              <span className={styles.switchThumb} />
            </button>
          </div>
        </section>

        {/* 카드 5: 내 기록 연동하기 */}
        <section className={styles.card}>
          <div className={styles.toggleRow}>
            <div className={styles.toggleInfo}>
              <strong className={styles.cardTitle}>내 기록 연동하기</strong>
              <span className={styles.toggleDesc}>
                기록이 있는 후기는 더 믿을 수 있어요. 공개할 항목만 고르세요
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={linkRecord}
              className={`${styles.switch} ${linkRecord ? styles.switchOn : ""}`}
              onClick={() => setLinkRecord((prev) => !prev)}
            >
              <span className={styles.switchThumb} />
            </button>
          </div>

          {linkRecord && (
            <>
              <div className={styles.checkList}>
                <label className={styles.checkRow}>
                  <input
                    type="checkbox"
                    checked={recordFields.usageDays}
                    onChange={(e) =>
                      setRecordFields((prev) => ({
                        ...prev,
                        usageDays: e.target.checked,
                      }))
                    }
                    className={styles.hiddenCheck}
                  />
                  <span
                    className={`${styles.customCheckbox} ${
                      recordFields.usageDays ? styles.checkboxChecked : ""
                    }`}
                  >
                    {recordFields.usageDays && "✓"}
                  </span>
                  <span className={styles.checkLabel}>사용 기간</span>
                  <strong className={styles.checkValue}>
                    {recordData.usageDays}
                  </strong>
                </label>

                <label className={styles.checkRow}>
                  <input
                    type="checkbox"
                    checked={recordFields.avgScore}
                    onChange={(e) =>
                      setRecordFields((prev) => ({
                        ...prev,
                        avgScore: e.target.checked,
                      }))
                    }
                    className={styles.hiddenCheck}
                  />
                  <span
                    className={`${styles.customCheckbox} ${
                      recordFields.avgScore ? styles.checkboxChecked : ""
                    }`}
                  >
                    {recordFields.avgScore && "✓"}
                  </span>
                  <span className={styles.checkLabel}>쓰는 동안 평균 점수</span>
                  <strong className={styles.checkValue}>
                    {recordData.avgScore}
                  </strong>
                </label>
              </div>

              <div className={styles.previewBox}>
                <span className={styles.previewTitle}>
                  후기 카드에는 이렇게 보여요
                </span>
                <div className={styles.previewBadges}>
                  <span className={styles.previewBadge}>기록 연동</span>
                  {recordFields.usageDays && (
                    <span className={styles.previewBadge}>
                      {recordData.usageDays} 사용
                    </span>
                  )}
                </div>
                <span className={styles.previewCaption}>
                  점수는 ‘원인’이 아니라 ‘함께 움직인 경향’으로 안내돼요
                </span>
              </div>
            </>
          )}
        </section>

        {/* 카드 6: 제휴 링크가 있어요 */}
        <section className={styles.card}>
          <div className={styles.toggleRow}>
            <div className={styles.toggleInfo}>
              <strong className={styles.cardTitle}>제휴 링크가 있어요</strong>
              <span className={styles.toggleDesc}>
                링크를 넣으면 광고 표기가 글 맨 위에 자동으로 붙어요
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={hasAffiliateLink}
              className={`${styles.switch} ${hasAffiliateLink ? styles.switchOn : ""}`}
              onClick={() => setHasAffiliateLink((prev) => !prev)}
            >
              <span className={styles.switchThumb} />
            </button>
          </div>

          {hasAffiliateLink && (
            <div className={styles.affiliateBody}>
              <input
                type="url"
                value={affiliateUrl}
                onChange={(e) => setAffiliateUrl(e.target.value)}
                placeholder="https://..."
                className={styles.urlInput}
              />
              <div className={styles.affiliatePreview}>
                <span className={styles.affiliateBadge}>제휴 링크 포함</span>
                <span className={styles.affiliateNote}>이렇게 표시돼요</span>
              </div>
            </div>
          )}
        </section>

        {/* 카드 7: 공개 범위 */}
        <section className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.cardTitle}>공개 범위</span>
          </div>

          <button
            type="button"
            className={`${styles.scopeOption} ${
              visibility === "public" ? styles.scopeOptionActive : ""
            }`}
            onClick={() => setVisibility("public")}
          >
            <span className={styles.radioOuter}>
              {visibility === "public" && (
                <span className={styles.radioInner} />
              )}
            </span>
            <div className={styles.scopeText}>
              <strong>전체 공개</strong>
              <span>커뮤니티 모두가 볼 수 있어요</span>
            </div>
          </button>
        </section>
      </div>

      {/* 3. 하단 고정 등록 바 */}
      <footer className={styles.footer}>
        <div className={styles.footerMeta}>
          <span>필수 항목 {requiredCompletedCount} / 3 완료</span>
          <span>{lastSavedText}</span>
        </div>
        <button
          type="button"
          disabled={!isSubmitReady}
          className={styles.submitBtn}
          onClick={() => onSubmit?.(buildPayload())}
        >
          등록하기
        </button>
      </footer>
    </div>
  );
};
