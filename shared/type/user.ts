import {
  AgeGroup,
  Gender,
  LoginProvider,
  SkinConcern,
  SuggestedIngredient,
} from "./skinOptions";
import { SkinType } from "./skinType";

export interface SkinProfile {
  id?: string;
  username: string;
  skinType: SkinType;
  concerns: SkinConcern[];
  avoidIngredients: SuggestedIngredient[];
  ageGroup: AgeGroup;
  gender: Gender;
  profile: string;
  total: total[];
  loginProviderLabel: LoginProvider;
  email: string;
}

export interface total {
  totalCount: number;
  streakCount: number;
  average: string;
}
