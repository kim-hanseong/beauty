"use client";

import Link, { type LinkProps } from "next/link";
import styles from "./linkBtn.module.css";

interface BaseProps {
  label?: string;
  className?: string;
  disabled?: boolean;
}

type LinkButtonProps = BaseProps & {
  as?: "link";
  href: LinkProps["href"];
  onClick?: LinkProps["onClick"];
};

type ActionButtonProps = BaseProps & {
  as: "button";
  href?: never;
  onClick?: () => void;
};

export type RoutineCreateLinkBtnProps = LinkButtonProps | ActionButtonProps;

export function LinkBtn(props: RoutineCreateLinkBtnProps) {
  const { label = "루틴 만들기", className = "", disabled = false } = props;

  const mergedClass = `${styles.routineLinkBtn} ${
    disabled ? styles.disabled : ""
  } ${className}`.trim();

  if (props.as === "button") {
    return (
      <button
        type="button"
        onClick={props.onClick}
        disabled={disabled}
        className={mergedClass}
      >
        {label}
      </button>
    );
  }

  return (
    <Link
      href={props.href}
      onClick={(e) => {
        if (disabled) {
          e.preventDefault();
          return;
        }
        props.onClick?.(e);
      }}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : undefined}
      className={mergedClass}
    >
      {label}
    </Link>
  );
}
