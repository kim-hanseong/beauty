import { Suspense } from "react";
import "./globals.css";
import Providers from "@/app/provider/providers";
import AuthSession from "./provider/Auth";
import { Toaster } from "sonner";
import { BottomFooter } from "@/shared/ui/footer/footer";
import ToastProvider from "@/shared/ui/toast/toastProvider";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        {/* 💡 새로고침 시 깜빡임 방지 및 저장된 테마 즉시 적용 스크립트 */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const theme = localStorage.getItem("theme");
                if (theme === "dark") {
                  document.documentElement.setAttribute("data-theme", "dark");
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body>
        <Providers>
          <Suspense fallback={null}>
            <Toaster position="top-center" richColors closeButton />
            <AuthSession>
              <ToastProvider position="top">
                <div>
                  {children}
                  <BottomFooter />
                </div>
              </ToastProvider>
            </AuthSession>
          </Suspense>
        </Providers>
      </body>
    </html>
  );
}
