import { connection } from "next/server";
import { createClient } from "@/app/lib/supabase/server";
import AuthProvider from "./auth-context";

export default async function AuthSession({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();

  const supabase = await createClient();

  const {
    data: { session },
  } = await supabase.auth.getSession();

  return <AuthProvider serverSession={session}>{children}</AuthProvider>;
}
