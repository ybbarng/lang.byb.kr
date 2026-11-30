import { defineConfig } from "@playwright/test";
import { BROWSER } from "./tests/browser";

export default defineConfig({
  webServer: {
    // 정적 내보내기(out/)를 운영 nginx처럼 내주는 작은 서버로 띄운다(tests/serve.ts)
    command: "npm run build && node tests/serve.ts 4173",
    port: 4173,
    timeout: 180_000,
  },
  testDir: "tests",
  testMatch: /(.+\.)?(test|spec)\.[jt]s/,
  // 뜨는 브라우저가 보안 수정 뒤 버전인지 먼저 본다(tests/browser.ts)
  globalSetup: "./tests/global-setup.ts",
  // 번들 Chromium 대신 패치된 시스템 Chrome을 샌드박스를 켜서 띄운다
  use: { ...BROWSER, baseURL: "http://localhost:4173" },
});
