import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",

    {
      files: ["**/*.{ts,tsx}"], // 어떤 파일에 적용할지
      rules: {
        "no-restricted-syntax": [
          // ESLint 내장 규칙 이름
          "error", // 위반하면 에러
          {
            selector: "Property[key.name='queryKey'] > ArrayExpression",
            message: "쿼리 키는 queryKeys 팩토리로만 만드세요.",
          },
        ],
      },
    },
  ]),
]);

export default eslintConfig;
