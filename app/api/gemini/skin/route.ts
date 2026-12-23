import { NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import { OBSERVATION_FIELDS, SUGGESTION_FIELDS } from "./goals";
import {
  ObservationItem,
  SuggestionItem,
  getErrorStatusOrCode,
} from "@/shared/type/saveRecord";
import { SkinRecordData } from "@/entities/skin-record/model";
import { SkinProfile } from "@/shared/type/user";

/** 식단 칸: 제안 항목이 '안 들어 있어야' 지킨 날 (회피형) */
const AVOID_FIELDS = ["breakfast", "lunch", "dinner", "snack"];

const hasValue = (v: unknown) =>
  Array.isArray(v)
    ? v.length > 0
    : typeof v === "string"
      ? v.trim().length > 0
      : !!v;

/** 하루 기록이 이 제안을 지킨 날인지 */
export function isSuggestionKept(
  record: SkinRecordData,
  s: Pick<SuggestionItem, "field" | "item" | "ingredients">,
): boolean {
  const value = (record as unknown as Record<string, unknown>)[s.field];
  if (!hasValue(value)) return false;

  const keywords = [s.item, ...(s.ingredients ?? [])].filter(
    (k): k is string => typeof k === "string" && k.trim().length > 0,
  );
  if (keywords.length === 0) return true;

  const text = JSON.stringify(value);
  const hit = keywords.some((k) => text.includes(k));
  return AVOID_FIELDS.includes(s.field) ? !hit : hit;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** 가장 최근 기록부터 거꾸로 이어진 연속 실천 일수 (최대 7) */
export function getKeptStreak(
  records: SkinRecordData[],
  s: Pick<SuggestionItem, "field" | "item" | "ingredients">,
): number {
  const sorted = [...(Array.isArray(records) ? records : [])].sort((a, b) =>
    String((a as unknown as Record<string, unknown>).date).localeCompare(
      String((b as unknown as Record<string, unknown>).date),
    ),
  );

  let streak = 0;
  let prevTime: number | null = null;

  for (let i = sorted.length - 1; i >= 0; i--) {
    const r = sorted[i];
    if (!isSuggestionKept(r, s)) break;

    const t = Date.parse(
      String((r as unknown as Record<string, unknown>).date),
    );
    if (prevTime !== null && !Number.isNaN(t) && prevTime - t > DAY_MS * 1.5) {
      break;
    }
    if (!Number.isNaN(t)) prevTime = t;

    streak++;
  }
  return Math.min(streak, 7);
}

/** streak(1~7)에 맞는 멘트 선택. 0 이면 null */
export function pickDayMent<T extends { day: number }>(
  dayMents: T[] | undefined,
  streak: number,
): T | null {
  if (streak < 1) return null;
  const list = dayMents ?? [];
  return list.find((m) => m.day === Math.min(streak, 7)) ?? list.at(-1) ?? null;
}

/* ---------- 표정 (허용된 타입만 엄격 유지) ---------- */
export const CHARACTER_EMOTIONS = [
  "joy",
  "excited",
  "moved",
  "regret",
  "disappointed",
  "angry",
  "frustrated",
  "neutral",
  "glass",
  "nomal",
  "surprised",
  "puzzled",
] as const;
export type CharacterEmotion = (typeof CHARACTER_EMOTIONS)[number];

export interface SpacedSentence {
  text: string;
  startEmotion: CharacterEmotion;
  endEmotion: CharacterEmotion;
}

export interface DayMent {
  day: number; // 1 ~ 7
  text: string;
  startEmotion: CharacterEmotion;
  endEmotion: CharacterEmotion;
}

export interface WeeklyMentGroup {
  id: string; // "q1", "q2", ...
  field: SuggestionItem["field"];
  item: string;
  dayMents: DayMent[];
}

export interface ExpressiveObservationItem {
  field: ObservationItem["field"];
  date: string;
  text: string;
  startEmotion: CharacterEmotion;
  endEmotion: CharacterEmotion;
}

export interface ExpressiveSuggestionItem {
  id: string; // "q1", "q2", ...
  field: SuggestionItem["field"];
  title: string;
  item: string;
  reason: string;
  stepLabel: string;
  ingredients: string[];
  addable: boolean;
  startEmotion: CharacterEmotion;
  endEmotion: CharacterEmotion;
}

export interface NormalizedSkinAnalysisResult {
  headline: SpacedSentence;
  summary: SpacedSentence;
  observations: ExpressiveObservationItem[];
  suggestions: ExpressiveSuggestionItem[];
  q: WeeklyMentGroup[];
}

/* ---------- 일차별 시작/끝 표정 팔레트 ---------- */
const DAY_EMOTION_PAIRS: Record<
  number,
  Array<{ startEmotion: CharacterEmotion; endEmotion: CharacterEmotion }>
> = {
  1: [
    { startEmotion: "neutral", endEmotion: "nomal" },
    { startEmotion: "puzzled", endEmotion: "glass" },
  ],
  2: [
    { startEmotion: "nomal", endEmotion: "glass" },
    { startEmotion: "glass", endEmotion: "joy" },
  ],
  3: [
    { startEmotion: "glass", endEmotion: "joy" },
    { startEmotion: "puzzled", endEmotion: "joy" },
  ],
  4: [
    { startEmotion: "joy", endEmotion: "excited" },
    { startEmotion: "surprised", endEmotion: "excited" },
  ],
  5: [
    { startEmotion: "joy", endEmotion: "excited" },
    { startEmotion: "excited", endEmotion: "moved" },
  ],
  6: [
    { startEmotion: "excited", endEmotion: "moved" },
    { startEmotion: "surprised", endEmotion: "moved" },
  ],
  7: [
    { startEmotion: "excited", endEmotion: "moved" },
    { startEmotion: "moved", endEmotion: "excited" },
  ],
};

/* ---------- 스키마 ---------- */
const sentenceWithEmotionsSchema = (description: string) => ({
  type: Type.OBJECT,
  description,
  propertyOrdering: ["text", "startEmotion", "endEmotion"],
  properties: {
    text: { type: Type.STRING, description },
    startEmotion: {
      type: Type.STRING,
      enum: [...CHARACTER_EMOTIONS],
      description:
        "문장 시작 시 애니메이션 캐릭터 표정. 다양한 표정을 고르게 사용",
    },
    endEmotion: {
      type: Type.STRING,
      enum: [...CHARACTER_EMOTIONS],
      description:
        "문장 끝/반응 시 애니메이션 캐릭터 표정. startEmotion과 다채롭게 조합",
    },
  },
  required: ["text", "startEmotion", "endEmotion"],
});

const observationsSchema = {
  type: Type.ARRAY,
  description:
    "함께 살펴볼 점 최대 3개. 기록 항목 간 연결이나 변화 경향이 보이는 항목만 작성하고 데이터를 기반으로 공통적인 루틴을 예상해서 말해줘. 식단/태그('붉어짐' 등)가 나오면 재치 있는 질문도 포함해줘",
  items: {
    type: Type.OBJECT,
    propertyOrdering: ["field", "date", "text", "startEmotion", "endEmotion"],
    properties: {
      field: {
        type: Type.STRING,
        enum: [...OBSERVATION_FIELDS],
        description:
          "핵심 근거가 된 기록 칸의 키 (예: routinePm, breakfast, lunch, dinner, snack, sleepHours, stressScore, condition, selectedTags)",
      },
      date: { type: Type.STRING, description: "예: 11/19 또는 11/16~11/19" },
      text: {
        type: Type.STRING,
        description:
          "80~100자 이내 구어체. 제안을 실천한 루틴이면 감탄사로 시작하는 구체적 칭찬(성분/날짜/시간대), 아니면 기록 간 연결 경향 + 궁금증 질문으로 서술. '~이어갔어요' 같은 평탄한 상태 서술 금지",
      },
      startEmotion: {
        type: Type.STRING,
        enum: [...CHARACTER_EMOTIONS],
        description: "관찰 시작 시 애니메이션 캐릭터 표정(다양하게 배분)",
      },
      endEmotion: {
        type: Type.STRING,
        enum: [...CHARACTER_EMOTIONS],
        description:
          "관찰 마무리/질문 시 애니메이션 캐릭터 표정(다양하게 배분)",
      },
    },
    required: ["field", "date", "text", "startEmotion", "endEmotion"],
  },
};

const dayMentsSchema = {
  type: Type.ARRAY,
  description:
    "이 제안을 연속으로 지킨 1~7일 차 응원 멘트 7개(day 1~7 각 1개씩). 일차가 올라갈수록 긍정 강도가 커지고 애니메이션 표정을 다채롭게 사용",
  items: {
    type: Type.OBJECT,
    propertyOrdering: ["day", "text", "startEmotion", "endEmotion"],
    properties: {
      day: { type: Type.INTEGER, description: "연속 실천 일차 (1~7)" },
      text: {
        type: Type.STRING,
        description:
          "40자 이내 구어체. 제안 항목(item)을 자연스럽게 언급. 다른 일차와 시작어·감탄사·비유 중복 금지",
      },
      startEmotion: {
        type: Type.STRING,
        enum: [...CHARACTER_EMOTIONS],
        description: "일차 시작 시 애니메이션 캐릭터 표정",
      },
      endEmotion: {
        type: Type.STRING,
        enum: [...CHARACTER_EMOTIONS],
        description: "일차 끝 시 애니메이션 캐릭터 표정",
      },
    },
    required: ["day", "text", "startEmotion", "endEmotion"],
  },
};

const suggestionsSchema = {
  type: Type.ARRAY,
  description:
    "회피형 식단 제안 또는 루틴·성분 제안 최대 4개. 같은 field 는 최대 1개. 각 항목의 id는 q1, q2, q3, q4 순서로 부여",
  items: {
    type: Type.OBJECT,
    propertyOrdering: [
      "id",
      "field",
      "title",
      "item",
      "reason",
      "stepLabel",
      "ingredients",
      "addable",
      "startEmotion",
      "endEmotion",
      "dayMents",
    ],
    properties: {
      id: {
        type: Type.STRING,
        description: "q와 상응하는 식별자 (예: q1, q2, q3, q4)",
      },
      field: { type: Type.STRING, enum: [...SUGGESTION_FIELDS] },
      title: {
        type: Type.STRING,
        description: "제안 한 문장, 40자 이내. 일차와 무관한 고정 안내",
      },
      item: {
        type: Type.STRING,
        description: "식단이면 피해야 할 음식·공통 요소, 루틴이면 단계명",
      },
      reason: {
        type: Type.STRING,
        description: "이유 한 문장, 60자 이내. 기록 근거 반영, 일차와 무관",
      },
      stepLabel: {
        type: Type.STRING,
        description: "루틴이면 위치(예: 토너 다음), 식단이면 빈 문자열",
      },
      ingredients: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "루틴이면 성분 최대 3개, 식단이면 빈 배열",
      },
      addable: {
        type: Type.BOOLEAN,
        description: "기록 칸에 항목으로 추가할 수 있으면 true",
      },
      startEmotion: {
        type: Type.STRING,
        enum: [...CHARACTER_EMOTIONS],
        description: "제안 시작 시 애니메이션 캐릭터 표정(다양하게 지정)",
      },
      endEmotion: {
        type: Type.STRING,
        enum: [...CHARACTER_EMOTIONS],
        description: "제안 강조 시 애니메이션 캐릭터 표정(다양하게 지정)",
      },
      dayMents: dayMentsSchema,
    },
    required: [
      "id",
      "field",
      "title",
      "item",
      "reason",
      "stepLabel",
      "ingredients",
      "addable",
      "startEmotion",
      "endEmotion",
      "dayMents",
    ],
  },
};

const TAG_RULES = `
[이름표(field) 규칙]
- 기록 데이터의 키 이름이 곧 field 이름표다: breakfast, lunch, dinner, snack, routineAm, routinePm, sleepHours, stressScore, photos, condition, selectedTags.
- observations, suggestions 의 모든 항목은 field 를 가장 먼저 쓰고, 근거가 된 기록 칸과 같은 field 를 고른다.
- suggestions 의 id 는 q1, q2, ... 로 부여하고, 일주일 치 멘트(q)의 같은 id(q1, q2, ...)와 1:1로 맞춘다.
`;

/* ---------- 유틸 ---------- */
const inList = <T extends readonly string[]>(
  list: T,
  v: unknown,
): v is T[number] =>
  typeof v === "string" && (list as readonly string[]).includes(v);

function parseStrictEmotion(
  v: unknown,
  fallback: CharacterEmotion,
): CharacterEmotion {
  return inList(CHARACTER_EMOTIONS, v) ? v : fallback;
}

function normalizeSentence(
  rawVal: unknown,
  fallbackStart: CharacterEmotion = "nomal",
  fallbackEnd: CharacterEmotion = "joy",
): SpacedSentence {
  if (typeof rawVal === "object" && rawVal !== null) {
    const obj = rawVal as Record<string, unknown>;
    const text = typeof obj.text === "string" ? obj.text.trim() : "";
    const startEmotion = parseStrictEmotion(obj.startEmotion, fallbackStart);
    const endEmotion = parseStrictEmotion(obj.endEmotion, fallbackEnd);
    return { text, startEmotion, endEmotion };
  }
  if (typeof rawVal === "string") {
    return {
      text: rawVal.trim(),
      startEmotion: fallbackStart,
      endEmotion: fallbackEnd,
    };
  }
  return { text: "", startEmotion: fallbackStart, endEmotion: fallbackEnd };
}

/** 1~7일 차 멘트를 일차별 1개씩 정리하고, 허용된 표정만 유지 */
function normalizeDayMents(rawVal: unknown, seed: number): DayMent[] {
  if (!Array.isArray(rawVal)) return [];

  const byDay = new Map<number, DayMent>();
  for (const item of rawVal) {
    if (typeof item !== "object" || item === null) continue;
    const o = item as Record<string, unknown>;

    const day = Math.floor(Number(o.day));
    const text = typeof o.text === "string" ? o.text.trim() : "";
    if (!Number.isFinite(day) || day < 1 || day > 7) continue;
    if (!text || byDay.has(day)) continue;

    const palette = DAY_EMOTION_PAIRS[day];
    const pair = palette[seed % palette.length];
    const startEmotion = parseStrictEmotion(o.startEmotion, pair.startEmotion);
    const endEmotion = parseStrictEmotion(o.endEmotion, pair.endEmotion);

    byDay.set(day, { day, text, startEmotion, endEmotion });
  }

  return [...byDay.values()].sort((a, b) => a.day - b.day);
}

function normalizeResult(raw: unknown): NormalizedSkinAnalysisResult {
  const rawAny = (raw ?? {}) as Record<string, unknown>;

  const headline = normalizeSentence(rawAny.headline, "nomal", "joy");
  const summary = normalizeSentence(rawAny.summary, "glass", "excited");

  const observations: ExpressiveObservationItem[] = (
    Array.isArray(rawAny.observations) ? rawAny.observations : []
  )
    .filter(
      (o: unknown): o is Record<string, unknown> =>
        typeof o === "object" &&
        o !== null &&
        inList(OBSERVATION_FIELDS, (o as Record<string, unknown>).field) &&
        typeof (o as Record<string, unknown>).text === "string" &&
        ((o as Record<string, unknown>).text as string).trim().length > 0,
    )
    .slice(0, 3)
    .map((o, idx): ExpressiveObservationItem => {
      const fallbackStarts: CharacterEmotion[] = [
        "puzzled",
        "surprised",
        "glass",
      ];
      const fallbackEnds: CharacterEmotion[] = ["joy", "excited", "moved"];
      return {
        field: o.field as ObservationItem["field"],
        date: typeof o.date === "string" ? o.date.trim() : "",
        text: String(o.text).trim(),
        startEmotion: parseStrictEmotion(
          o.startEmotion,
          fallbackStarts[idx % fallbackStarts.length],
        ),
        endEmotion: parseStrictEmotion(
          o.endEmotion,
          fallbackEnds[idx % fallbackEnds.length],
        ),
      };
    });

  const seenS = new Set<string>();
  const filteredSuggestions: Array<Record<string, unknown>> = [];
  for (const s of Array.isArray(rawAny.suggestions) ? rawAny.suggestions : []) {
    if (typeof s !== "object" || s === null) continue;
    const sObj = s as Record<string, unknown>;
    if (!inList(SUGGESTION_FIELDS, sObj.field)) continue;
    if (typeof sObj.title !== "string" || sObj.title.trim().length === 0)
      continue;
    if (seenS.has(sObj.field)) continue;
    seenS.add(sObj.field);
    filteredSuggestions.push(sObj);
    if (filteredSuggestions.length >= 4) break;
  }

  const suggestions: ExpressiveSuggestionItem[] = [];
  const q: WeeklyMentGroup[] = [];

  filteredSuggestions.forEach((s, i) => {
    const qId = `q${i + 1}`;
    const field = s.field as SuggestionItem["field"];
    const item = typeof s.item === "string" ? s.item.trim() : "";

    suggestions.push({
      id: qId,
      field,
      title: typeof s.title === "string" ? s.title.trim() : "",
      item,
      reason: typeof s.reason === "string" ? s.reason.trim() : "",
      stepLabel: typeof s.stepLabel === "string" ? s.stepLabel.trim() : "",
      ingredients: Array.isArray(s.ingredients)
        ? s.ingredients
            .filter(
              (ing: unknown): ing is string =>
                typeof ing === "string" && ing.trim().length > 0,
            )
            .map((ing: string) => ing.trim())
            .slice(0, 3)
        : [],
      addable: Boolean(s.addable),
      startEmotion: parseStrictEmotion(
        s.startEmotion,
        i % 2 === 0 ? "surprised" : "puzzled",
      ),
      endEmotion: parseStrictEmotion(
        s.endEmotion,
        i % 2 === 0 ? "excited" : "moved",
      ),
    });

    q.push({
      id: qId,
      field,
      item,
      dayMents: normalizeDayMents(s.dayMents, i),
    });
  });

  // 오직 observations, suggestions, summary, headline, q 키만 반환
  return {
    headline,
    summary,
    observations,
    suggestions,
    q,
  };
}

function hasMeaningfulData(value: unknown): boolean {
  if (!value) return false;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "object") return Object.keys(value).length > 0;
  return false;
}

/** 지난주 제안별 연속 실천 일수 (식단은 '피한 날', 루틴은 '한 날'로 계산) */
function buildComplianceHint(
  lastWeekSuggestions: unknown,
  records: SkinRecordData[],
) {
  if (!Array.isArray(lastWeekSuggestions)) return [];
  const validRecords = Array.isArray(records) ? records : [];

  return (lastWeekSuggestions as SuggestionItem[])
    .filter((s) => s && typeof s.field === "string")
    .map((s) => ({
      field: s.field,
      title: s.title,
      item: s.item,
      keptStreak: getKeptStreak(validRecords, s),
    }));
}

function buildComputedStats(
  records: SkinRecordData[],
  prevSkinData: unknown,
  complianceHint: Array<{ keptStreak?: number }> = [],
) {
  const validRecords = Array.isArray(records) ? records : [];
  const totalDays = validRecords.length;

  const sleepValues = validRecords
    .map((r) => r.sleepHours)
    .filter(
      (v): v is number => typeof v === "number" && !Number.isNaN(v) && v > 0,
    );
  const stressValues = validRecords
    .map((r) => r.stressScore)
    .filter(
      (v): v is number => typeof v === "number" && !Number.isNaN(v) && v > 0,
    );
  const conditionValues = validRecords
    .map((r) => r.condition)
    .filter(
      (v): v is number => typeof v === "number" && !Number.isNaN(v) && v > 0,
    );

  const avg = (arr: number[]) =>
    arr.length > 0
      ? Number((arr.reduce((acc, cur) => acc + cur, 0) / arr.length).toFixed(1))
      : null;

  const averageCondition = avg(conditionValues);
  const avoidanceStreakDay = Math.min(
    7,
    complianceHint.reduce(
      (max, h) => Math.max(max, Number(h.keptStreak ?? 0)),
      0,
    ),
  );

  return {
    recordedDaysCount: totalDays,
    isLessThanThreeDays: totalDays < 3,
    hasPrevWeekData: hasMeaningfulData(prevSkinData),
    validSleepCount: sleepValues.length,
    averageSleepHours: avg(sleepValues),
    validStressCount: stressValues.length,
    averageStressScore: avg(stressValues),
    validConditionCount: conditionValues.length,
    averageCondition,
    isConditionHighThreeOrMore:
      typeof averageCondition === "number" && averageCondition >= 3,
    avoidanceStreakDay,
    isCompletedSevenDays: avoidanceStreakDay >= 7,
  };
}

function buildImageParts(photos: unknown) {
  if (!Array.isArray(photos)) return [];

  return photos
    .filter(
      (item): item is string =>
        typeof item === "string" && item.trim().length > 0,
    )
    .slice(0, 3)
    .map((rawPhoto) => {
      const trimmed = rawPhoto.trim();
      const match = trimmed.match(
        /^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/,
      );
      if (match) {
        return {
          inlineData: {
            mimeType: match[1],
            data: match[2],
          },
        };
      }
      return {
        inlineData: {
          mimeType: "image/jpeg",
          data: trimmed,
        },
      };
    });
}

async function generateWithRetry(
  ai: GoogleGenAI,
  params: Parameters<GoogleGenAI["models"]["generateContent"]>[0],
  maxRetries = 2,
) {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await ai.models.generateContent(params);
    } catch (err: unknown) {
      lastError = err;
      const status = getErrorStatusOrCode(err);
      const isRetryable = status === 503 || status === 429;
      if (!isRetryable || attempt === maxRetries) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
    }
  }
  throw lastError;
}

export async function POST(req: Request) {
  try {
    const apiKey =
      process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Server API Key Missing" },
        { status: 500 },
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const body = await req.json();
    const {
      profile,
      weeklyRecords = [],
      prevSkinData = null,
      lastWeekSuggestions = null,
      weekNumber,
      photos,
    } = body as {
      profile?: SkinProfile;
      weeklyRecords?: SkinRecordData[];
      prevSkinData?: SkinRecordData;
      lastWeekSuggestions?: unknown;
      weekNumber?: number;
      persona?: { name?: string; roleTag?: string };
      photos?: string[];
    };

    const avoidList =
      profile?.avoidIngredients && profile.avoidIngredients.length > 0
        ? profile.avoidIngredients.join(", ")
        : "없음";

    const complianceHint = buildComplianceHint(
      lastWeekSuggestions,
      weeklyRecords,
    );
    const computedStats = buildComputedStats(
      weeklyRecords,
      prevSkinData,
      complianceHint,
    );

    const systemInstruction = `
너는 사용자의 피부 기록을 함께 살펴보는 친근하고 털털한 스킨케어 코치야.
말투는 스트리머 탬탬버린처럼 구어체 위주로 자연스럽고 솔직하며, 과장된 감탄사나 가벼운 리액션을 섞되 진단이나 처방은 하지 않고 기록 흐름과 다음 행동을 툭 던져주듯 말해줘.

[지난주 이행 반영 규칙]
- headline, summary 는 지난주 제안 이행 정도(제안 준수 힌트의 keptStreak, 계산된 통계의 avoidanceStreakDay)를 반영해 톤을 정한다.
- 이행이 없으면 다그치지 말고 가볍게 다시 시작하자는 톤으로 쓴다.
- 이행이 이어졌으면 연속 일수에 걸맞게 점점 더 신나고 긍정적인 톤으로 쓴다.

[제안별 dayMents 사다리 규칙]
- 각 suggestion 은 dayMents 에 day 1~7 멘트를 정확히 7개, 빠짐없이 쓴다.
- 긍정 강도는 일차가 올라갈수록 반드시 커진다(후퇴 금지):
  · 1일 차: 첫걸음 인정. 담백하고 가벼운 응원
  · 2일 차: 이틀째 이어가는 걸 알아봐 주는 톤
  · 3일 차: 습관이 붙기 시작했다는 칭찬, 한 단계 업
  · 4일 차: 중반 탄력, 눈에 띄게 신나는 톤
  · 5일 차: 확실한 칭찬, 앞으로가 기대된다는 톤
  · 6일 차: 완주 직전, 감탄이 최고조에 가까운 톤
  · 7일 차: 일주일 완주 축하(가장 긍정적이고 감동적) + 다음 스텝 한 줄
- 같은 suggestion 안에서도, 다른 suggestion 끼리도 문장 시작어·감탄사·비유를 겹치지 않게 다채롭게 쓴다.
- 피부가 좋아졌다고 단정하지 않는다. "잘 쌓이는 중", "꾸준히 해내는 중"처럼 실천 자체를 칭찬한다.
- 각 멘트는 해당 suggestion 의 item 을 자연스럽게 언급한다.
- title, reason 은 일차와 상관없는 고정 안내로 쓰고, 일차별 응원은 dayMents 에만 쓴다.

[애니메이션 캐릭터 표정 다채로움 & startEmotion/endEmotion 규칙]
- 애니메이션 캐릭터 표정을 다채롭게 써달라: 한 가지 표정만 반복하지 말고 문맥과 감정 변화에 맞춰 startEmotion과 endEmotion을 다양하게 조합해 써라.
- 놀라는 표정("surprised")과 어리둥절한 표정("puzzled")을 포함해 다양한 표정을 상황에 맞게 적극적으로 활용하라.
- 사용 가능 표정 목록: joy, excited, moved, regret, disappointed, angry, frustrated, neutral, glass, nomal, surprised, puzzled. (이 목록 외의 표정은 절대 쓰지 마라.)

[핵심 규칙]
- 피하고 싶은 성분(${avoidList})은 절대 추천하지 않고, 제외했다는 설명도 쓰지 않는다.
${TAG_RULES}
`;

    const responseSchema = {
      type: Type.OBJECT,
      propertyOrdering: ["headline", "summary", "observations", "suggestions"],
      properties: {
        headline: sentenceWithEmotionsSchema(
          "30자 이내 한 줄 총평과 시작/끝 애니메이션 캐릭터 표정. 지난주 제안 이행 여부와 연속 일수 반영",
        ),
        summary: sentenceWithEmotionsSchema(
          "2문장 요약과 시작/끝 애니메이션 캐릭터 표정. 이행 흐름 및 근거/다음 방향 반영",
        ),
        observations: observationsSchema,
        suggestions: suggestionsSchema,
      },
      required: ["headline", "summary", "observations", "suggestions"],
    };

    const imageParts = buildImageParts(photos);

    const userPrompt = `
[주차 정보]
${JSON.stringify({ weekNumber: weekNumber ?? null }, null, 2)}

[유저 프로필]
${JSON.stringify(profile ?? {}, null, 2)}

[계산된 통계]
${JSON.stringify(computedStats, null, 2)}

[제안 준수 힌트]
${JSON.stringify(complianceHint, null, 2)}

[지난주 데이터]
${JSON.stringify(prevSkinData ?? null, null, 2)}

[지난주 제안]
${JSON.stringify(lastWeekSuggestions ?? null, null, 2)}

[이번 주 기록]
${JSON.stringify(weeklyRecords, null, 2)}
`;

    const response = await generateWithRetry(ai, {
      model: "gemini-3.6-flash",
      contents: [userPrompt, ...imageParts],
      config: {
        systemInstruction,
        temperature: 0.75,
        responseMimeType: "application/json",
        responseSchema,
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response from Gemini");
    }

    const normalizedData: NormalizedSkinAnalysisResult = normalizeResult(
      JSON.parse(resultText),
    );

    return NextResponse.json({
      success: true,
      data: normalizedData,
      computedStats,
    });
  } catch (error: unknown) {
    console.error("Weekly Skin Analysis API Error:", error);
    return NextResponse.json(
      {
        error: "Failed to analyze weekly skin data",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}

export const EMOTION_ALT: Record<CharacterEmotion, string> = {
  joy: "기쁜 표정",
  excited: "신난 표정",
  moved: "감동한 표정",
  regret: "아쉬운 표정",
  disappointed: "실망한 표정",
  angry: "분노한 표정",
  frustrated: "좌절한 표정",
  neutral: "평온한 표정",
  glass: "유리 표정",
  nomal: "기본 표정",
  surprised: "놀라는 표정",
  puzzled: "어리둥절한 표정",
};
