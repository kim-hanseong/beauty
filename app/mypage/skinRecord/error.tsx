"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { SkinReocrdError } from "@/widgets/mypage-skinRecord/ui/skinRecordError";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleRetry = () => {
    startTransition(() => {
      router.refresh();
      reset();
    });
  };

  return (
    <SkinReocrdError
      description={error.message || "인터넷 연결을 확인하고 다시 불러와 주세요"}
      isRetrying={isPending}
      onRetry={handleRetry}
    />
  );
}
