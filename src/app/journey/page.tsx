import type { Metadata } from "next";
import { Journey } from "./journey";

const TITLE = "내 언어 여행길";

export const metadata: Metadata = {
  title: `${TITLE} · lang.byb.kr`,
  description:
    "살아온 때마다 어떤 언어를 어떻게 공부했는지, 분기마다 돌 하나로 놓은 여행길",
};

export default function Page() {
  return <Journey title={TITLE} />;
}
