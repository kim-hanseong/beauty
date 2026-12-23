"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import styles from "./profileEdit.module.css";
import type { SkinProfile, total } from "@/shared/type/user";
import { CheckedTip } from "@/shared/ui/checkTip/checkedTip";
import LoginProviderIconButton from "@/shared/ui/LoginProviderIconButton/LoginProviderIconButton";
import { compressImage } from "@/shared/lib/image";
import { useAddUser } from "@/features/edit-profile/useUpdateProfileMutation";
import { useUser } from "@/entities/user/api/useUserQuery";

interface ProfileEditPageProps {
  initialValues: SkinProfile;
}

type ChangeHandler = <K extends keyof SkinProfile>(
  key: K,
  value: SkinProfile[K],
) => void;

interface BasicInfoProps {
  form: SkinProfile;
  onChange: ChangeHandler;
}

interface AccountInfoProps {
  form: SkinProfile;
}

interface ProfileFooterProps {
  isSaving: boolean;
  onSave: () => void;
}

interface BasicInfoProps {
  form: SkinProfile;
  onChange: ChangeHandler;
}

export function ProfileEditForm() {
  const { data: user } = useUser();
  if (!user) {
    throw new Error("프로필을 불러오지 못했어요.");
  }

  const [form, setForm] = useState<SkinProfile>(user);
  const { mutateAsync, isPending } = useAddUser();

  const handleChange: ChangeHandler = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };
  const handleSave = async () => {
    const isChanged =
      form.username !== user.username || form.profile !== user.profile;

    if (!isChanged) return;
    if (!USERNAME_REGEX.test(form.username.trim())) return;

    const { id, ...values } = form;
    await mutateAsync(values);
  };

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <BasicInfo form={form} onChange={handleChange} />
        <AccountInfo form={form} />
      </main>

      <ProfileFooter isSaving={isPending} onSave={handleSave} />
    </div>
  );
}

const USERNAME_REGEX = /^[가-힣a-zA-Z0-9]{2,10}$/;

function ProfileAvatar({
  form,
  onChange,
}: {
  form: SkinProfile;
  onChange?: ChangeHandler;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const firstLetter = form.username?.trim().charAt(0) || "?";
  const imageUrl = form.profile?.trim() ?? "";

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const compressedDataUrl = await compressImage(file, 512, 512, 0.8);
      onChange?.("profile", compressedDataUrl);
    } finally {
      e.target.value = "";
    }
  };

  return (
    <div className={styles.avatarWrap}>
      <div className={styles.profileAvatar}>
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt="프로필 이미지"
            fill
            sizes="112px"
            unoptimized
            className={styles.profileImage}
          />
        ) : (
          <span className={styles.profileInitial}>{firstLetter}</span>
        )}
      </div>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        aria-label="프로필 사진 변경"
        className={styles.badge}
      >
        ✎
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className={styles.hiddenInput}
      />
    </div>
  );
}

function BasicInfo({ form, onChange }: BasicInfoProps) {
  const trimmedName = (form.username ?? "").trim();
  const isUsernameValid = USERNAME_REGEX.test(trimmedName);
  const isInvalidName = trimmedName.length > 0 && !isUsernameValid;

  const total: total | undefined = form.total?.[0];
  const stats = [
    { label: "총 기록", value: `${total?.totalCount ?? 0}일`, delay: "0ms" },
    {
      label: "연속 기록",
      value: `${total?.streakCount ?? 0}일`,
      delay: "90ms",
    },
    { label: "평균 점수", value: `${total?.average ?? 0}점`, delay: "180ms" },
  ];

  return (
    <section className={styles.card}>
      <h2 className={styles.sectionTitle}>기본 정보</h2>

      <ProfileAvatar form={form} onChange={onChange} />

      <div className={styles.stats}>
        {stats.map((item) => (
          <div
            key={item.label}
            className={styles.st}
            style={{ animationDelay: item.delay }}
          >
            <small>{item.label}</small>
            <b>{item.value}</b>
          </div>
        ))}
      </div>
      <div className={styles.nameWrap}>
        <label htmlFor="username" className={styles.fieldLabel}>
          사용자 이름
        </label>

        <input
          id="username"
          type="text"
          value={form.username ?? ""}
          onChange={(e) => onChange("username", e.target.value)}
          aria-invalid={isInvalidName}
          className={`${styles.nicknameInput} ${
            isInvalidName ? styles.nicknameInputInvalid : ""
          }`}
        />
        <CheckedTip
          checked={!isInvalidName}
          text={
            isInvalidName
              ? "이미 사용 중인 이름이에요"
              : "한글, 영문, 숫자 2~10자 · 30일에 한 번 바꿀 수 있어요"
          }
          className={isInvalidName ? styles.warn : undefined}
        />
      </div>
    </section>
  );
}

function AccountInfo({ form }: AccountInfoProps) {
  return (
    <section className={styles.card}>
      <h2 className={styles.sectionTitle}>계정 정보</h2>
      <div>
        <label className={styles.fieldLabel}>로그인 방식</label>
        <div className={styles.readonlyBox}>
          <LoginProviderIconButton
            provider={form.loginProviderLabel}
            size={33}
          />
          <p>{form.email}</p>
        </div>
      </div>
    </section>
  );
}

function ProfileFooter({ isSaving, onSave }: ProfileFooterProps) {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <button
          type="button"
          onClick={onSave}
          disabled={isSaving}
          className={styles.saveBtn}
        >
          {isSaving ? "저장 중..." : "변경사항 저장하기"}
        </button>
      </div>
    </footer>
  );
}
