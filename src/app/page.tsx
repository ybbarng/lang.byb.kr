import type { Metadata } from "next";
import { Home } from "./home";

export const metadata: Metadata = {
  title: "lang.byb.kr · 나의 언어 공부",
  description: "세상의 말을, 하나씩 내 것으로. 언어 공부 사이트 모음",
};

export default function Page() {
  return <Home />;
}
