import { NextResponse } from "next/server";
import { createClient } from "@/app/lib/supabase/server"; // 본인 프로젝트의 createClient 경로에 맞게 수정하세요!

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  // 로그인 성공 후 리디렉션할 기본 페이지 (원하시는 경로로 수정 가능, 예: /dashboard 등)
  const next = searchParams.get("next") ?? "/";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // 인증 성공 시 원래 가려던 곳 또는 메인으로 이동
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // 인증 실패 시 로그인 페이지나 에러 페이지로 리디렉션
  return NextResponse.redirect(
    `${origin}/login?message=Could not login with provider`,
  );
}
