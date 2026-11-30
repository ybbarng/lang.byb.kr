"use client";

import Link from "next/link";
import { type CSSProperties, Fragment, useEffect, useState } from "react";
import { LANGUAGES, type Language, type Stage, stageAt } from "@/lib/languages";
import s from "./home.module.css";

const TITLE = "세상의 말을, 하나씩 내 것으로";
const NOTEBOOK = "나의 공부 노트";
const SOMEDAY = "언젠가 배울 말";
const JOURNEY = "내 언어 여행길 보기";
// 손글씨 글꼴은 손글씨로 쓰는 글자만 받아 온다(한글 글꼴 전체는 무겁다)
const handFont = `https://fonts.googleapis.com/css2?family=Gaegu:wght@700&display=swap&text=${encodeURIComponent(
  TITLE + NOTEBOOK + SOMEDAY + JOURNEY,
)}`;

const STAGE_LABEL: Record<Stage, string> = {
  learning: "배우는 중",
  upcoming: "곧 시작",
  someday: "언젠가",
};

const host = (url: string) => url.replace(/^https?:\/\//, "");
const accent = (l: Language) => ({ "--accent": l.accent }) as CSSProperties;

export function Home() {
  // 미리 그린 HTML은 빌드 시각 기준이다. 같은 시각으로 붙인 뒤 화면을 연 순간의 날짜로 다시 정한다
  const [now, setNow] = useState(() => new Date(process.env.BUILD_TIME ?? 0));
  useEffect(() => {
    setNow(new Date());
  }, []);

  const staged = LANGUAGES.map((language) => ({
    ...language,
    current: stageAt(language, now),
  }));
  const learning = staged.filter((l) => l.current === "learning");
  const upcoming = staged.filter((l) => l.current === "upcoming");
  const someday = staged.filter((l) => l.current === "someday");

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        rel="preconnect"
        href="https://fonts.gstatic.com"
        crossOrigin="anonymous"
      />
      <link rel="stylesheet" href={handFont} precedence="default" />

      <div className={`${s.paper} min-h-screen`}>
        <div className="mx-auto max-w-5xl px-5 pb-16 pt-12 sm:px-12 sm:pt-20">
          <header>
            <p className="text-sm font-medium tracking-wide text-slate-500">
              lang.byb.kr · 나의 언어 공부
            </p>
            <h1
              className={`${s.hand} mt-2 text-4xl leading-tight text-slate-800 sm:text-6xl sm:leading-none`}
            >
              {/* 좁은 화면에서는 쉼표 뒤에서 줄을 바꾼다 */}
              {TITLE.split(", ").map((part, i) => (
                <Fragment key={part}>
                  <span className="inline-block">
                    {part}
                    {i === 0 ? "," : ""}
                  </span>
                  {i === 0 ? " " : ""}
                </Fragment>
              ))}
            </h1>
            <p className={`${s.greetings} mt-4 text-slate-500`}>
              {LANGUAGES.map((l) => (
                <span key={l.code} lang={l.code} style={accent(l)}>
                  {l.greeting}
                </span>
              ))}
              <span>안녕하세요</span>
            </p>
            <ul
              className="mt-5 flex flex-wrap gap-2 text-sm"
              aria-label="단계별 언어 수"
            >
              <li className={s.stat}>
                배우는 중 <b>{learning.length}</b>
              </li>
              <li className={s.stat}>
                곧 시작 <b>{upcoming.length}</b>
              </li>
              <li className={s.stat}>
                언젠가 <b>{someday.length}</b>
              </li>
            </ul>
          </header>

          <section className="mt-12" aria-labelledby="notebook">
            <h2
              id="notebook"
              className={`${s.hand} text-2xl text-slate-700 sm:text-3xl`}
            >
              {NOTEBOOK}
            </h2>
            <ul className="mt-4 grid gap-5 md:grid-cols-2">
              {learning.map((l) => (
                <li key={l.code}>
                  <article
                    className={s.card}
                    style={accent(l)}
                    data-testid={`lang-${l.code}`}
                  >
                    <div className={s.band}>
                      <span>{l.name}</span>
                      <span className={s.badge}>{STAGE_LABEL.learning}</span>
                    </div>
                    <div className={s.body}>
                      <p className={s.greeting} lang={l.code}>
                        {l.greeting}
                      </p>
                      <p className={s.desc}>{l.korean}</p>
                      {l.url && (
                        <a
                          className={s.go}
                          href={l.url}
                          data-testid={`lang-${l.code}-site`}
                        >
                          <span>
                            <span className="block font-semibold">
                              공부하러 가기
                            </span>
                            <span className="block text-xs opacity-80">
                              {host(l.url)}
                            </span>
                          </span>
                          <span aria-hidden="true" className="text-xl">
                            →
                          </span>
                        </a>
                      )}
                      {l.tools?.length ? (
                        <ul className={s.tools}>
                          {l.tools.map((tool) => (
                            <li key={tool.url}>
                              <a href={tool.url}>
                                {tool.label}
                                <span aria-hidden="true">→</span>
                              </a>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  </article>
                </li>
              ))}
              {upcoming.map((l) => (
                <li key={l.code}>
                  <article
                    className={`${s.card} ${s.waiting}`}
                    style={accent(l)}
                    data-testid={`lang-${l.code}`}
                  >
                    <div className={s.band}>
                      <span>{l.name}</span>
                      <span className={s.badge}>{STAGE_LABEL.upcoming}</span>
                    </div>
                    <div className={s.body}>
                      <p className={s.greeting} lang={l.code}>
                        {l.greeting}
                      </p>
                      <p className={s.desc}>{l.korean}</p>
                      <p className="mt-auto pt-6 text-sm text-slate-500">
                        노트를 준비하고 있어요
                      </p>
                    </div>
                    <span className={s.stamp}>{l.startsOn} 시작</span>
                  </article>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-14" aria-labelledby="someday">
            <h2
              id="someday"
              className={`${s.hand} text-2xl text-slate-700 sm:text-3xl`}
            >
              {SOMEDAY}
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {someday.map((l) => (
                <li
                  key={l.code}
                  className={s.slot}
                  style={accent(l)}
                  data-testid={`lang-${l.code}`}
                >
                  <span className={s.slotGreeting} lang={l.code}>
                    {l.greeting}
                  </span>
                  <span
                    className="text-sm font-semibold text-slate-600"
                    lang={l.code}
                  >
                    {l.name}
                  </span>
                  <span className="text-xs text-slate-400">{l.korean}</span>
                </li>
              ))}
              <li className={`${s.slot} ${s.more}`} aria-label="다음 언어">
                <span className={s.slotGreeting}>+</span>
                <span className="text-sm font-semibold text-slate-500">
                  그리고 또…
                </span>
                <span className="text-xs text-slate-400">
                  다음 말은 무엇일까
                </span>
              </li>
            </ul>
          </section>

          <p className="mt-12">
            <Link
              className={`${s.journey} ${s.hand}`}
              href="/journey"
              prefetch={false}
            >
              {JOURNEY}
              <span aria-hidden="true">→</span>
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
