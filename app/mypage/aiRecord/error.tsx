"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { ProfileFetchError } from "@/widgets/mypage-profileEditie/ui/profileEditError";
import MyPageError from "@/page/mypage/mypageError";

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

  return <MyPageError reset={handleRetry} />;
}
