// src/shared/constants/modalKeys.ts

export const MODAL_KEYS = {
  RECORD_DETAIL: "record-detail",
  REVIEW_MODAL: "review-modal",
  WASH_ROUTINE_EDIT: "wash-routine-edit",
  IMAGE_MODL: "image-zoom",
  SAVE_ROUTINE: "save-routine",
  MYPAGE_SKIN_RECORD_CALENDAR: "maypage-skin-record-calendar",
  MYPAGE_AI_SKIN_DETAIL_RECORD: "mypage-ai-skin-detail-record",
  COMMUNITY_POST_MODAL: "community-post-modal",
  SELECT_PRODUCT_MODAL: "select-product-modal",

  // 필요한 다른 모달 키들도 여기에 추가
} as const;

// 타입으로도 쓸 수 있게 추출
export type ModalKey = (typeof MODAL_KEYS)[keyof typeof MODAL_KEYS];
