import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 정적 내보내기: 서버 코드 없이 모든 화면을 빌드 때 미리 그려 out/ 에 낸다. nginx가 내려주기만 한다(Dockerfile).
  // trailingSlash를 켜지 않아 /journey 는 out/journey.html 이 되고, nginx의 try_files $uri.html 이 찾는다.
  output: "export",
  images: { unoptimized: true },
  poweredByHeader: false,
  // 미리 그린 HTML과 브라우저가 같은 날짜로 시작하게 빌드 시각을 넣어 둔다(홈의 단계 판단)
  env: { BUILD_TIME: new Date().toISOString() },
};

export default nextConfig;
