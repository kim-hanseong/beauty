"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "./server";

export async function kakaoLogin() {
  const supabase = await createClient();
  const headerList = await headers();
  const origin = headerList.get("origin") || "http://localhost:3000";

  // 1. Supabase OAuth 요청
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "kakao",
    options: {
      redirectTo: `${origin}/auth/callback`,
    },
  });

  if (error) {
    console.error("카카오 로그인 에러:", error.message);
    throw new Error(error.message);
  }

  // 2. 성공 시 리디렉션 (try/catch 바깥에서 단독으로 실행되어야 함)
  if (data.url) {
    redirect(data.url);
  }
}
