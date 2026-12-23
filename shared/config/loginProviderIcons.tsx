import { SiKakao, SiGoogle, SiGithub } from "react-icons/si";

import type { IconType } from "react-icons";
import { LoginProvider } from "../type/SkinConcern";

export const LOGIN_PROVIDER_ICONS: Record<LoginProvider, IconType> = {
  kakao: SiKakao,
  google: SiGoogle,
  github: SiGithub,
};
