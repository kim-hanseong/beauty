import { LOGIN_PROVIDER_ICONS } from "@/shared/config/loginProviderIcons";
import type { LoginProvider } from "@/shared/type/SkinConcern";

interface LoginProviderIconButtonProps {
  provider: LoginProvider;
  size?: number;
  className?: string;
}

const PROVIDER_COLORS: Record<LoginProvider, string> = {
  kakao: "#FEE500",
  google: "#F1F3F4",
  github: "#24292F",
};

const PROVIDER_ICON_COLORS: Record<LoginProvider, string> = {
  kakao: "#191919",
  google: "#4285F4",
  github: "#FFFFFF",
};

export default function LoginProviderIconButton({
  provider,
  size = 40,
  className,
}: LoginProviderIconButtonProps) {
  const ProviderIcon = LOGIN_PROVIDER_ICONS[provider];

  return (
    <button
      type="button"
      disabled
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        backgroundColor: PROVIDER_COLORS[provider],
        color: PROVIDER_ICON_COLORS[provider],
      }}
      className={[
        "inline-flex items-center justify-center disabled:opacity-100",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <ProviderIcon size={size * 0.55} />
    </button>
  );
}
