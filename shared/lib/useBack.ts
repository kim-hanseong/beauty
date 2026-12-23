"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";

export function useBack(fallbackUrl = "/") {
  const router = useRouter();

  const onBack = useCallback(() => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(fallbackUrl);
    }
  }, [router, fallbackUrl]);

  return onBack;
}
