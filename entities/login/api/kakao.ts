import { createBrowserClient } from "@supabase/ssr";

export const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);
export async function signInWithKakao(): Promise<void> {
  try {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "kakao",
    });

    if (error) {
      console.error("Error signing in with Kakao:", error.message);

      return;
    }
  } catch (err) {
    console.error("Unexpected error during Kakao sign-in:", err);
  }
}
