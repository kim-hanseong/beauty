import React from "react";
import type { RoutineCategory } from "../model/categories";

const PATHS: Record<RoutineCategory, React.ReactNode> = {
  cleanser: (
    <path d="M9 3h6v3H9zM8 6h8l1 3v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9z" />
  ),
  toner: (
    <path d="M10 3h4v3h-4zM8 9a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2z" />
  ),
  serum: (
    <path d="M12 2v4M9 6h6v2H9zM10 8h4l1 3v8a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2v-8z" />
  ),
  cream: <path d="M5 7h14v3H5zM6 10h12v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z" />,
  sunscreen: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4" />
    </>
  ),
};

export const CategoryIcon: React.FC<{ category: RoutineCategory }> = ({
  category,
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {PATHS[category]}
  </svg>
);
