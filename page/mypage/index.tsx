"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import styles from "./index.module.css";
import { useUser } from "@/entities/user/api/useUserQuery";
import { total as UserTotal } from "@/shared/type/user";
import LoginProviderIconButton from "@/shared/ui/LoginProviderIconButton/LoginProviderIconButton";
import Image from "next/image";
import { LoginProvider } from "@/shared/type/skinOptions";

export type ThemeMode = "system" | "light" | "dark";
export type DialogType = "logout" | "leave" | null;
export type MyPageRoute =
  | "routine"
  | "skin-profile"
  | "ai-history"
  | "export-csv"
  | "privacy"
  | "contact";

export interface MyPageProps {
  appVersion?: string;
  adSlot?: React.ReactNode;
  statsState?: {
    data?: UserTotal;
    isLoading: boolean;
    isError: boolean;
    refetch: () => void;
  };
  isSessionExpired?: boolean;
  onReLogin?: () => void;
  onNavigate?: (route: MyPageRoute) => void;
  onConfirmLogout?: () => Promise<void> | void;
  onConfirmLeave?: () => Promise<void> | void;
}

const DIALOG_CONTENT: Record<
  Exclude<DialogType, null>,
  { title: string; description: string; confirmText: string; isDanger: boolean }
> = {
  logout: {
    title: "로그아웃할까요?",
    description: "다시 로그인하면 기록을 그대로 볼 수 있어요.",
    confirmText: "로그아웃",
    isDanger: false,
  },
  leave: {
    title: "정말 탈퇴할까요?",
    description: "기록, 사진, AI 평가가 모두 삭제되고 되돌릴 수 없어요.",
    confirmText: "탈퇴하기",
    isDanger: true,
  },
};

const THEME_OPTIONS: { value: ThemeMode; label: string }[] = [
  { value: "system", label: "시스템" },
  { value: "light", label: "라이트" },
  { value: "dark", label: "다크" },
];

export function MyPage({
  appVersion = "Skin Calendar v1.0.0",
  adSlot,
  statsState,
  isSessionExpired = false,
  onReLogin,
  onNavigate,
  onConfirmLogout,
  onConfirmLeave,
}: MyPageProps) {
  const {
    data: user,
    error: userError,
    isLoading: isUserLoading,
    isError: isUserError,
    refetch: refetchUser,
  } = useUser();

  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [reminderTime, setReminderTime] = useState("오후 9:00");
  const [theme, setTheme] = useState<ThemeMode>("system");
  const [activeDialog, setActiveDialog] = useState<DialogType>(null);

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState(false);
  const [adFailed, setAdFailed] = useState(false);

  const handleLogout = async () => {
    setLogoutError(false);
    setIsLoggingOut(true);
    try {
      await onConfirmLogout?.();
    } catch {
      setLogoutError(true);
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleConfirmDialog = async () => {
    const target = activeDialog;
    setActiveDialog(null);
    if (target === "logout") {
      await handleLogout();
    } else if (target === "leave") {
      await onConfirmLeave?.();
    }
  };

  const displayName = user?.username?.trim() || "회원";
  const displayEmail = user?.email ?? "";
  const displayProfile = user?.profile ?? "";
  const displayInitial = displayName.slice(0, 1) || "회";
  const providerLabel = user?.loginProviderLabel;

  return (
    <div
      className={styles.wrapper}
      data-theme={theme === "system" ? undefined : theme}
    >
      <main className={styles.app}>
        <MyPageProfileCard
          inital={displayInitial}
          name={displayName}
          email={displayEmail}
          providerLabel={providerLabel}
          profile={displayProfile}
        />

        <MyPageAdSlot
          adSlot={adSlot}
          failed={adFailed}
          onError={() => setAdFailed(true)}
        />

        <MyPageRoutineSection
          skinType={user?.skinType}
          onNavigate={onNavigate}
        />

        <MyPageAiSection onNavigate={onNavigate} />

        <MyPagePreferencesSection
          reminderEnabled={reminderEnabled}
          reminderTime={reminderTime}
          theme={theme}
          onToggleReminder={() => setReminderEnabled((prev) => !prev)}
          onChangeReminderTime={setReminderTime}
          onChangeTheme={setTheme}
        />

        <MyPageAccountSection
          isLoggingOut={isLoggingOut}
          onOpenDialog={setActiveDialog}
        />

        <MyPageLogoutErrorBanner visible={logoutError} onRetry={handleLogout} />

        <p className={styles.ver}>{appVersion}</p>
      </main>

      <MyPageConfirmDialog
        activeDialog={activeDialog}
        onClose={() => setActiveDialog(null)}
        onConfirm={handleConfirmDialog}
      />
    </div>
  );
}

interface MyPageProfileCardProps {
  inital: string;
  profile: string;
  name: string;
  email: string;
  providerLabel?: LoginProvider;
}

function MyPageProfileCard({
  inital,
  profile,
  name,
  email,
  providerLabel,
}: MyPageProfileCardProps) {
  return (
    <section className={styles.card}>
      <div className={styles.pf}>
        <div className={styles.av} aria-hidden="true">
          <Image
            width={56}
            height={56}
            alt="섬네일"
            src={profile}
            className={styles.thumb}
          />
        </div>
        <div>
          <b>{name}</b>
          {email && <small>{email}</small>}
          {providerLabel && (
            <LoginProviderIconButton provider={providerLabel} size={33} />
          )}
        </div>
        <Link href="/mypage/profileEdit" className={styles.edit}>
          <b>수정</b>
        </Link>
      </div>
    </section>
  );
}

interface MyPageAdSlotProps {
  adSlot?: React.ReactNode;
  failed: boolean;
  onError: () => void;
}

function MyPageAdSlot({ adSlot, failed, onError }: MyPageAdSlotProps) {
  if (failed || !adSlot) return null;

  return (
    <aside className={styles.adCard} aria-label="스폰서 영역" onError={onError}>
      {adSlot}
    </aside>
  );
}

interface MyPageRoutineSectionProps {
  skinType?: string;
  onNavigate?: (route: MyPageRoute) => void;
}

function MyPageRoutineSection({
  skinType,
  onNavigate,
}: MyPageRoutineSectionProps) {
  return (
    <>
      <div className={styles.lb}>내 루틴</div>
      <div className={styles.list}>
        <Link
          href="/mypage/routineEdit"
          className={styles.row}
          onClick={() => onNavigate?.("routine")}
        >
          <div className={styles.t}>
            <b>세안 루틴 편집</b>
            <small>현재 루틴을 확인해 보세요</small>
          </div>
          <span className={styles.chev}>›</span>
        </Link>

        <Link
          href="/mypage/personalInfo"
          className={styles.row}
          onClick={() => onNavigate?.("skin-profile")}
        >
          <div className={styles.t}>
            <b>피부 타입 · 고민</b>
            <small>평가 추천에 반영돼요</small>
          </div>
          <span className={styles.v}>{skinType ?? "—"}</span>
          <span className={styles.chev}>›</span>
        </Link>
      </div>
    </>
  );
}

interface MyPageAiSectionProps {
  onNavigate?: (route: MyPageRoute) => void;
}

function MyPageAiSection({ onNavigate }: MyPageAiSectionProps) {
  return (
    <>
      <div className={styles.lb}>AI 평가</div>
      <div className={styles.list}>
        <Link
          href="/mypage/aiRecord"
          className={styles.row}
          onClick={() => onNavigate?.("ai-history")}
        >
          <div className={styles.t}>
            <b>평가 기록 보기</b>
            <small>지난 평가와 제안을 다시 볼 수 있어요</small>
          </div>
          <span className={styles.chev}>›</span>
        </Link>

        <Link href="/mypage/skinRecord" className={styles.row}>
          <div className={styles.t}>
            <b>내 기록 보기</b>
            <small>내 피부 루틴 기록을 다시 볼 수 있어요</small>
          </div>
          <span className={styles.chev}>›</span>
        </Link>
      </div>
    </>
  );
}

interface MyPagePreferencesSectionProps {
  reminderEnabled: boolean;
  reminderTime: string;
  theme: ThemeMode;
  onToggleReminder: () => void;
  onChangeReminderTime: (value: string) => void;
  onChangeTheme: (value: ThemeMode) => void;
}

function MyPagePreferencesSection({
  reminderEnabled,
  reminderTime,
  theme,
  onToggleReminder,
  onChangeReminderTime,
  onChangeTheme,
}: MyPagePreferencesSectionProps) {
  return (
    <>
      <div className={styles.lb}>알림 · 화면</div>
      <div className={styles.list}>
        <div className={`${styles.row} ${styles.staticRow}`}>
          <div className={styles.t}>
            <b>기록 알림</b>
            <small>잊지 않고 오늘을 남길 수 있어요</small>
          </div>
          <button
            type="button"
            className={styles.sw}
            role="switch"
            aria-checked={reminderEnabled}
            aria-label="기록 알림"
            onClick={onToggleReminder}
          />
        </div>

        {reminderEnabled && (
          <div className={`${styles.row} ${styles.staticRow}`}>
            <div className={styles.t}>
              <b>알림 시간</b>
            </div>
            <select
              className={styles.select}
              aria-label="알림 시간"
              value={reminderTime}
              onChange={(e) => onChangeReminderTime(e.target.value)}
            >
              <option value="오후 8:00">오후 8:00</option>
              <option value="오후 9:00">오후 9:00</option>
              <option value="오후 10:00">오후 10:00</option>
            </select>
          </div>
        )}

        <div className={`${styles.row} ${styles.staticRow} ${styles.wrapRow}`}>
          <div className={styles.t}>
            <b>화면 테마</b>
          </div>
          <div className={styles.seg} role="radiogroup" aria-label="화면 테마">
            {THEME_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={theme === opt.value}
                onClick={() => onChangeTheme(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

interface MyPageAccountSectionProps {
  isLoggingOut: boolean;
  onOpenDialog: (dialog: Exclude<DialogType, null>) => void;
}

function MyPageAccountSection({
  isLoggingOut,
  onOpenDialog,
}: MyPageAccountSectionProps) {
  return (
    <>
      <div className={styles.lb}>계정</div>
      <div className={styles.list}>
        <button
          type="button"
          className={styles.row}
          disabled={isLoggingOut}
          onClick={() => onOpenDialog("logout")}
        >
          <div className={styles.t}>
            <b>{isLoggingOut ? "로그아웃 중…" : "로그아웃"}</b>
          </div>
        </button>
        <button
          type="button"
          className={`${styles.row} ${styles.danger}`}
          disabled={isLoggingOut}
          onClick={() => onOpenDialog("leave")}
        >
          <div className={styles.t}>
            <b>회원 탈퇴</b>
            <small>모든 기록이 삭제되며 되돌릴 수 없어요</small>
          </div>
        </button>
      </div>
    </>
  );
}

interface MyPageLogoutErrorBannerProps {
  visible: boolean;
  onRetry: () => void;
}

function MyPageLogoutErrorBanner({
  visible,
  onRetry,
}: MyPageLogoutErrorBannerProps) {
  if (!visible) return null;

  return (
    <div className={styles.toastError} role="alert">
      <span>로그아웃하지 못했어요</span>
      <button type="button" onClick={onRetry}>
        다시 시도
      </button>
    </div>
  );
}

interface MyPageConfirmDialogProps {
  activeDialog: DialogType;
  onClose: () => void;
  onConfirm: () => void;
}

function MyPageConfirmDialog({
  activeDialog,
  onClose,
  onConfirm,
}: MyPageConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (activeDialog) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [activeDialog]);

  const currentDialogData = activeDialog ? DIALOG_CONTENT[activeDialog] : null;

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      {currentDialogData && (
        <div className={styles.dg}>
          <h3>{currentDialogData.title}</h3>
          <p>{currentDialogData.description}</p>
          <div className={styles.bt}>
            <button type="button" onClick={onClose}>
              취소
            </button>
            <button
              type="button"
              className={`${styles.ok} ${
                currentDialogData.isDanger ? styles.d : ""
              }`}
              onClick={onConfirm}
            >
              {currentDialogData.confirmText}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}

export default MyPage;
