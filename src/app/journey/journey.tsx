"use client";

import Link from "next/link";
import { type MouseEvent, useEffect, useRef, useState } from "react";
import {
  darkText,
  ERAS,
  isGap,
  LANG,
  type LangCode,
  LEVELS,
  SKILL,
  type Skill,
  shade,
} from "@/lib/journey/data";
import { iconSvg } from "@/lib/journey/icons";
import { drawJourney, type Measure, type Picked } from "@/lib/journey/render";
import { stoneDetail } from "@/lib/journey/text";
import "@/lib/journey/journey.css";
import s from "./journey.module.css";

const langs = Object.keys(LANG) as LangCode[];
const skills = Object.entries(SKILL) as [Skill, string][];

// 처음엔 '지금' 돌을 보여 준다
const nowPick = (): Picked => {
  for (const era of ERAS) {
    if (isGap(era)) continue;
    const st = era.stones.find((s) => s.now);
    if (st) return { st, era };
  }
  throw new Error("'지금' 돌이 없다");
};

/** 고른 돌 표시(.sel)를 el 하나로 옮긴다 */
const markSelected = (map: HTMLElement, el: Element | null) => {
  for (const x of map.querySelectorAll(".stone.sel")) x.classList.remove("sel");
  el?.classList.add("sel");
};

export function Journey({ title }: { title: string }) {
  const [picked, setPicked] = useState<Picked>(nowPick);
  const { st, era } = picked;

  const mapRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<SVGPathElement>(null);
  // 다시 그릴 때 쓰는 값은 다시 렌더링하지 않도록 ref에 둔다
  const pickedRef = useRef(picked);
  const drawnStones = useRef<Picked[]>([]);

  useEffect(() => {
    const map = mapRef.current;
    const measurePath = measureRef.current;
    if (!map || !measurePath) return;

    const measure: Measure = (d) => {
      measurePath.setAttribute("d", d);
      return {
        length: measurePath.getTotalLength(),
        pointAt: (t) => measurePath.getPointAtLength(t),
      };
    };

    let drawnWidth = 0;
    const render = () => {
      const drawing = drawJourney(map.clientWidth, measure);
      map.innerHTML = drawing.svg;
      drawnStones.current = drawing.stones;
      drawnWidth = map.clientWidth;
      // 다시 그려도 고른 돌 표시는 지킨다
      const i = drawing.stones.findIndex((p) => p.st === pickedRef.current.st);
      markSelected(map, map.querySelector(`.stone[data-i="${i}"]`));
    };

    render();
    // 폰은 주소창이 숨을 때도 resize가 와서, 너비가 바뀔 때만 다시 그린다
    let timer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (map.clientWidth !== drawnWidth) render();
      }, 150);
    };
    addEventListener("resize", onResize);
    return () => {
      clearTimeout(timer);
      removeEventListener("resize", onResize);
    };
  }, []);

  const onMapClick = (event: MouseEvent<HTMLDivElement>) => {
    const el = (event.target as Element).closest<SVGGElement>(".stone");
    if (!el) return;
    markSelected(event.currentTarget, el);
    const next = drawnStones.current[Number(el.dataset.i)];
    pickedRef.current = next;
    setPicked(next);
  };

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        rel="preconnect"
        href="https://fonts.gstatic.com"
        crossOrigin="anonymous"
      />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Gaegu:wght@400;700&display=swap"
        precedence="default"
      />

      {/* 손떨림 필터와 경로 길이를 재는 데 쓰는 보이지 않는 SVG */}
      <svg width="0" height="0" className={s.defs} aria-hidden="true">
        <defs>
          <filter id="rough">
            <feTurbulence
              type="fractalNoise"
              baseFrequency=".9"
              numOctaves={2}
              seed={3}
            />
            <feDisplacementMap in="SourceGraphic" scale={1.2} />
          </filter>
        </defs>
        <path ref={measureRef} />
      </svg>

      <div className={s.paper}>
        <div className={s.wrap}>
          {/* 옛 화면처럼 마우스를 올렸을 때만 미리 받는다(보이자마자 받으면 안 쓴 CSS 경고가 난다) */}
          <Link
            href="/"
            prefetch={false}
            className="inline-flex min-h-[2.75rem] items-center text-sm font-medium tracking-wide text-slate-500 hover:text-slate-700"
            data-testid="journey-home"
          >
            ← lang.byb.kr · 나의 언어 공부
          </Link>
          <h1 className={s.hand}>{title}</h1>
          <p className={s.sub}>
            돌 하나가 한 분기예요. 색은 언어, 돌 위 그림은 그때 공부한 방법,
            진하기는 그 방법(읽기·말하기…)으로 쟀을 때의 수준. 돌을 누르면
            아래에 자세히 나와요.
          </p>
          <div className={s.keys}>
            {langs.map((code) => (
              <span key={code}>
                {LANG[code].name}
                <span className={s.shades}>
                  {LEVELS.map((lv) => (
                    <i
                      key={lv}
                      style={{ background: shade(code, lv) }}
                      title={lv}
                    />
                  ))}
                </span>
              </span>
            ))}{" "}
            <span className={s.muted}>
              ← 연할수록 초급(A1), 진할수록 높은 수준
            </span>{" "}
            <div className={s.emos}>
              {/* 항목 사이 간격은 여백(margin)만으로 둔다 */}
              {skills.map(([k, name]) => (
                <span
                  key={k}
                  // biome-ignore lint/security/noDangerouslySetInnerHtml: 아이콘은 이 저장소 코드가 만든 고정 SVG 문자열이다
                  dangerouslySetInnerHTML={{
                    __html: `${iconSvg(k, 18, "#334155", 1.6)} ${name}`,
                  }}
                />
              ))}{" "}
              <span>
                <i className={s.mileDot} /> 인생 전환점(입학·입사)
              </span>
            </div>
          </div>
          {/* biome-ignore lint/a11y/useKeyWithClickEvents: 돌은 SVG 안에 innerHTML로 그려 마우스·터치로만 고른다(옛 화면과 같다) */}
          {/* biome-ignore lint/a11y/noStaticElementInteractions: 위와 같다 */}
          <div
            className={`journey-map ${s.map}`}
            ref={mapRef}
            onClick={onMapClick}
            data-testid="journey-map"
          />
          <div className={s.info} data-testid="journey-info" aria-live="polite">
            <div
              className={s.big}
              style={{ background: shade(st.lang, st.lv) }}
              // biome-ignore lint/security/noDangerouslySetInnerHtml: 아이콘은 이 저장소 코드가 만든 고정 SVG 문자열이다
              dangerouslySetInnerHTML={{
                __html: iconSvg(
                  st.skill,
                  28,
                  darkText(st.lv) ? LANG[st.lang].color : "#fff",
                  2.2,
                ),
              }}
            />
            <div>
              <div className={s.t1}>
                {st.when} · {era.title}
                {era.plan ? " · 계획" : ""}
              </div>
              <div className={s.t2}>{st.text}</div>
              <div className={s.t1}>{stoneDetail(st)}</div>
              {st.skills && (
                <div className={`${s.t1} ${s.strong}`}>
                  지금 {LANG[st.lang].name} 기능별: {st.skills}
                </div>
              )}
            </div>
          </div>
          <p className={s.note}>
            2027년부터는 계획이고, 2026년 전 수준은 짐작이에요.
          </p>
        </div>
      </div>
    </>
  );
}
