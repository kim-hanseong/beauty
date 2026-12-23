export const dataURLtoBlob = (dataURL: string): Blob => {
  // 1. 입력값이 비어있거나 올바른 DataURL 형식이 아닐 경우 방어
  if (!dataURL || !dataURL.startsWith("data:") || !dataURL.includes(",")) {
    throw new Error("유효하지 않은 DataURL 형식입니다.");
  }

  const arr = dataURL.split(",");

  // 2. 정규식 매칭 결과가 null일 경우를 대비해 옵셔널 체이닝 및 기본값(Fallback) 처리
  const match = arr[0].match(/:(.*?);/);
  const mime = match ? match[1] : "image/jpeg"; // 매칭 실패 시 기본 벤더 타입 지정

  const bstr = atob(arr[1] || "");
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }

  return new Blob([u8arr], { type: mime });
};
