"use client";

import React, { useEffect, useRef } from "react";
import styles from "./category.module.css";
import { ROUTINE_CATEGORIES, type RoutineCategory } from "../model/categories";
import { CategoryIcon } from "./categoryIcons";
import { SkinProductBase } from "@/shared/type/washRoutine";

interface CategoryMenuProps {
  open: boolean;
  value: RoutineCategory | null;
  onSelect: (category: RoutineCategory) => void;
  onClose: () => void;
  onSubmit: () => void;
}

export const CategoryMenu: React.FC<CategoryMenuProps> = ({
  open,
  value,
  onSelect,
  onClose,
  onSubmit,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  // 바깥을 누르면 닫기
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (menuRef.current?.contains(t)) return;
      onClose();
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open, onClose]);

  const handle = () => {
    onSubmit();
    // onClose();
  };

  return (
    <div
      ref={menuRef}
      role="menu"
      aria-label="카테고리 선택"
      className={`${styles.menu} ${open ? styles.open : styles.closed}`}
      // 또는 인라인 스타일로 바로 지정:
      style={{
        opacity: open ? 1 : 0,
        pointerEvents: open ? "auto" : "none",
        transition: "opacity 0.18s ease",
      }}
    >
      {ROUTINE_CATEGORIES.map((c) => (
        <span
          key={c.key}
          type="button"
          role="menuitemradio"
          aria-checked={value === c.key}
          className={styles.item}
          onClick={handle}
        >
          <i className={styles.icon} style={{ background: c.color }}>
            <CategoryIcon category={c.key} />
          </i>
          {c.label}
        </span>
      ))}
    </div>
  );
};
