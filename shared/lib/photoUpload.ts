export interface ProcessPhotoUploadOptions {
  files: FileList | File[] | null | undefined;
  currentPhotos: string[];
  maxPhotos: number;
  compressImage: (file: File) => Promise<string>;
  onError?: (error: unknown, file: File) => void;
  onPartialError?: (failedCount: number, succeededCount: number) => void;
}

export async function processPhotoUpload(
  options: ProcessPhotoUploadOptions,
): Promise<string[]> {
  const {
    files,
    currentPhotos,
    maxPhotos,
    compressImage,
    onError,
    onPartialError,
  } = options;

  if (!files) return currentPhotos;

  const fileList = Array.from(files);
  if (fileList.length === 0) return currentPhotos;

  const remainingSlots = Math.max(0, maxPhotos - currentPhotos.length);
  if (remainingSlots === 0) return currentPhotos;

  const results = await Promise.allSettled(
    fileList.map((file) => compressImage(file)),
  );

  const succeeded: string[] = [];
  let failedCount = 0;

  results.forEach((result, index) => {
    if (result.status === "fulfilled") {
      succeeded.push(result.value);
    } else {
      failedCount += 1;
      onError?.(result.reason, fileList[index]);
    }
  });

  if (failedCount > 0) {
    onPartialError?.(failedCount, succeeded.length);
  }

  if (succeeded.length === 0) return currentPhotos;

  return [...currentPhotos, ...succeeded.slice(0, remainingSlots)];
}
export function createPhotoChangeHandler(params: {
  getCurrentPhotos: () => string[];
  onChange: (nextPhotos: string[]) => void;
  maxPhotos: number;
  compressImage: (file: File) => Promise<string>;
  onError?: (error: unknown) => void;
}) {
  return async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    try {
      const nextPhotos = await processPhotoUpload({
        files,
        currentPhotos: params.getCurrentPhotos(),
        maxPhotos: params.maxPhotos,
        compressImage: params.compressImage,
        onError: params.onError,
      });
      params.onChange(nextPhotos);
    } finally {
      e.target.value = "";
    }
  };
}
