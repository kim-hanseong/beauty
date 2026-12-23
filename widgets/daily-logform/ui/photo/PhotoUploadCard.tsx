import React from "react";
import Image from "next/image";
import styles from "./PhotoUploadCard.module.css";

const MAX = 3;

interface PhotoUploadCardProps {
  photos: string[];
  onPhotoChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onPhotoRemove: (index: number) => void;
}

export const PhotoUploadCard: React.FC<PhotoUploadCardProps> = ({
  photos,
  onPhotoChange,
  onPhotoRemove,
}) => {
  const fileInput = (
    <input
      type="file"
      accept="image/*"
      multiple
      onChange={onPhotoChange}
      className={styles.fileInput}
    />
  );

  return (
    <section className={styles.card}>
      <div className={styles.lb}>
        피부 사진
        <em>
          {photos.length} / {MAX}
        </em>
      </div>

      {photos.length === 0 ? (
        <label className={styles.photo}>
          <b>사진 촬영 또는 선택</b>
          얼굴 정면, 좌우 측면을 같은 밝기로
          {fileInput}
        </label>
      ) : (
        <>
          <div className={styles.thumbs}>
            {photos.map((src, idx) => (
              <div key={`${src}-${idx}`} className={styles.thumbWrapper}>
                <Image
                  src={src}
                  alt={`피부 사진 미리보기 ${idx + 1}`}
                  width={100}
                  height={100}
                  unoptimized
                  className={styles.thumbImg}
                />
                <button
                  type="button"
                  className={styles.deleteBtn}
                  onClick={() => onPhotoRemove(idx)}
                  aria-label={`사진 ${idx + 1} 삭제`}
                >
                  ✕
                </button>
              </div>
            ))}

            {photos.length < MAX && (
              <label className={styles.addTile} aria-label="사진 추가">
                <span aria-hidden="true">＋</span>
                {fileInput}
              </label>
            )}
          </div>
          <p className={styles.hint}>얼굴 정면, 좌우 측면을 같은 밝기로</p>
        </>
      )}
    </section>
  );
};
