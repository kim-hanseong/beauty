"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import styles from "./ImageModal.module.css";
import { CloseBtn } from "@/shared/ui/closeBtn/closeBtn";

interface ImageZoomModalProps {
  imgUrl: string;
  onClose: () => void;
}

export const ImageZoomModal: React.FC<ImageZoomModalProps> = ({
  imgUrl,
  onClose,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!imgUrl) return null;

  return (
    <dialog
      open
      className={styles.dialogModal}
      onClick={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className={styles.modalInner} onClick={(e) => e.stopPropagation()}>
        <div className={styles.closeWrap}>
          <CloseBtn onClose={onClose} />
        </div>

        <div className={styles.imageBox}>
          <Image
            src={imgUrl}
            alt="확대된 피부 사진"
            fill
            sizes="(max-width: 640px) 92vw, 398px"
            className={styles.zoomedImg}
          />
        </div>
      </div>
    </dialog>
  );
};
