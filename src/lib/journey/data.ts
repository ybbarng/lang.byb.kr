/**
 * 언어 여행길(/journey)의 기록. 돌 하나가 한 분기(또는 한 시기)다.
 *
 * - 돌 색은 언어, 진하기는 그 분기에 한 공부 기능으로 쟀을 때의 수준(연하면 A1), 아이콘은 공부 방법.
 * - 2027년부터는 계획(`plan`)이다. 2026년 전 수준은 짐작이고, 근거가 있으면 `basis`에 적는다.
 * - 화면에 회사 이름을 쓰지 않는다('첫 회사', '지금 회사').
 */
import { LANGUAGES } from '$lib/languages';

export type LangCode = 'en' | 'fr' | 'ja' | 'es';
export type Skill = 'class' | 'test' | 'read' | 'word' | 'listen' | 'grammar' | 'write' | 'speak';
export type Level = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

export type Stone = {
    /** 화면에 쓰는 때: '1999~2000', '2009', '2023 2분기' */
    when: string;
    lang: LangCode;
    skill: Skill;
    lv: Level;
    /** 넓은 화면에서 돌 아래 쓰는 짧은 글 */
    s: string;
    /** 정보 칸에 쓰는 설명 */
    text: string;
    /** 수준을 정한 근거. 없으면 짐작이다 */
    basis?: string;
    /** 같은 분기에 곁들인 공부(돌 오른쪽 위 작은 돌) */
    sub?: Stone;
    /** 같은 분기에 함께 이어 간 다른 언어 공부(정보 칸에만 나온다) */
    with?: Stone;
    /** '지금' 돌. 정확히 하나다 */
    now?: boolean;
    /** 지금 그 언어의 기능별 수준 */
    skills?: string;
    /** 돌 아래 적는 인생 전환점 */
    mile?: string;
    /** 이 돌 앞(길 위 작은 점)에 적는 인생 전환점: '1997 초등학교 입학' */
    mileBefore?: string;
};

/** 시기 동안 함께 이어 가는 언어. 돌 사이 작은 점으로 찍는다 */
export type Keep = { lang: LangCode; text: string; strong?: boolean };

export type StoneEra = {
    title: string;
    when: string;
    age?: string;
    /** 이 시기에 주로 배운 언어. 길 색과 깃발 색이 된다 */
    c: LangCode;
    /** 같은 group의 시기는 한 큰 시대로 묶여 깃발로만 나뉜다 */
    group?: string;
    /** 출발점에 적는 전환점: '1990.5 태어남' */
    start?: string;
    plan?: boolean;
    keep?: Keep[];
    stones: Stone[];
    /** 맨 끝 길 뒤에 적는 말 */
    tail?: string;
};

/** 공부를 쉬어 간 시기. 글 없이 점선 길로 그리고, 그동안의 인생 전환점(miles)만 회색 점으로 찍는다 */
export type GapEra = { title: string; when: string; age: string; gap: true; miles: string[] };

export type Era = StoneEra | GapEra;

export const isGap = (era: Era): era is GapEra => 'gap' in era;

function homeLanguage(code: LangCode) {
    const language = LANGUAGES.find((l) => l.code === code);
    if (!language) throw new Error(`languages.ts에 ${code}가 없다`);
    return { name: language.korean, color: language.accent };
}

/** 언어 이름과 색. 홈 목록(languages.ts)에 없는 영어만 여기 둔다 */
export const LANG: Record<LangCode, { name: string; color: string }> = {
    en: { name: '영어', color: '#0e7c86' },
    fr: homeLanguage('fr'),
    ja: homeLanguage('ja'),
    es: homeLanguage('es')
};

export const SKILL: Record<Skill, string> = {
    class: '수업·학원',
    test: '시험',
    read: '책 읽기',
    word: '단어',
    listen: '듣기',
    grammar: '문법',
    write: '쓰기',
    speak: '말하기'
};

export const LEVELS: Level[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

/** 수준별 언어 색 진하기(%). 나머지는 흰색과 섞는다 */
const MIX: Record<Level, number> = { A1: 22, A2: 42, B1: 62, B2: 82, C1: 100 };

export const shade = (lang: LangCode, lv: Level) =>
    `color-mix(in srgb, ${LANG[lang].color} ${MIX[lv]}%, #fff)`;

/** 연한 돌 위에는 흰 아이콘 대신 언어 색 아이콘을 쓴다 */
export const darkText = (lv: Level) => MIX[lv] < 50;

const S = (
    when: string,
    lang: LangCode,
    skill: Skill,
    lv: Level,
    s: string,
    text: string,
    more: Partial<Stone> = {}
): Stone => ({ when, lang, skill, lv, s, text, ...more });

const frDaily = (when: string, lv: Level) =>
    S(when, 'fr', 'speak', lv, '매일 말하기', '프랑스어 매일 말하기·듣기');

export const ERAS: Era[] = [
    {
        title: '학교 다닐 때',
        when: '1997~2008',
        age: '만 6~18살',
        c: 'en',
        group: 'en',
        start: '1990.5 태어남',
        stones: [
            S('1999~2000', 'en', 'class', 'A1', '학교 영어 시작', '초등학교 3학년, 학교 영어 수업 시작', {
                mileBefore: '1997 초등학교 입학',
                sub: S('1999~2000', 'en', 'word', 'A1', '', '아버지가 사 주신 영어사전 뒤적이며 놀기')
            }),
            S('2001~2002', 'en', 'class', 'A1', 'GnB영어학원', '초5부터 GnB영어학원'),
            S(
                '2003~2005',
                'en',
                'class',
                'A2',
                '프라임영어학원?',
                '중학교, 다른 동네 영어학원(프라임영어학원이었던 것 같음)',
                { mile: '중학교 입학' }
            ),
            S('2006~2008', 'en', 'test', 'B1', '수능 1~2등급', '고등학교, 수능 영어 1~2등급', {
                mile: '고등학교 입학',
                basis: '수능은 읽기·듣기 시험이라 바로 견줄 수 없어 이듬해 TEPS 수준으로 짐작'
            })
        ]
    },
    {
        title: '대학과 첫 회사',
        when: '2009~2015',
        age: '만 18~25살',
        c: 'en',
        group: 'en',
        stones: [
            S('2009', 'en', 'test', 'B1', 'TEPS 500점대', '대학 입학 TEPS 500점대 초반, 대학영어1', {
                mile: '대학교 입학'
            }),
            S(
                '2015',
                'en',
                'test',
                'B1',
                'TEPS 600 넘김',
                '첫 회사를 다니며 대학원 준비, TEPS 여러 번 쳐서 600점 넘김',
                { mileBefore: '2013.8 첫 회사 입사' }
            )
        ]
    },
    {
        title: '쉬어 간 때',
        when: '2016~2022',
        age: '만 25~32살',
        gap: true,
        miles: ['2016 대학원 입학', '2018 지금 회사 입사']
    },
    {
        title: '프랑스어와 함께',
        when: '2023~2026',
        age: '만 32~36살',
        c: 'fr',
        stones: [
            S('2023 2분기', 'fr', 'read', 'A1', '첫걸음 책', '첫걸음 책 완독'),
            S('2023 3분기', 'fr', 'word', 'A1', '단어장', '단어장, 매달 500개'),
            S('2023 4분기', 'fr', 'word', 'A1', '단어 2,196개', '단어장 보너스 2,196개'),
            S('2024 1분기', 'fr', 'read', 'A2', '어린왕자', '어린왕자 27장'),
            S('2024 2분기', 'fr', 'word', 'A2', '어린왕자 단어', '어린왕자 단어 1,933개'),
            S('2024 3분기', 'fr', 'listen', 'A1', '꼬마 니콜라 인강', '꼬마 니콜라 인강'),
            S('2024 4분기', 'fr', 'read', 'A2', '해리포터 1', '해리포터 1권'),
            S('2025 1분기', 'fr', 'read', 'B1', '해리포터 2', '해리포터 2권'),
            S('2025 2분기', 'fr', 'read', 'B1', '해리포터 3·4', '해리포터 3·4권'),
            S('2025 3분기', 'fr', 'read', 'B1', '해리포터 4·5', '해리포터 4·5권'),
            S('2025 4분기', 'fr', 'read', 'B1', '해리포터 6·7', '해리포터 6·7권'),
            S('2026 1분기', 'fr', 'listen', 'A2', 'RFI 듣기', 'RFI A2 듣기 퀴즈', {
                basis: '듣기 A2(로드맵 노트, 문제도 A2 단계)'
            }),
            S('2026 2분기', 'fr', 'grammar', 'B2', '문법', 'Claude와 문법, 월말 시험', {
                basis: 'A1~C1 문법을 한 번 훑고 DELF 진단 B2(31/40, 6-03)'
            }),
            S('2026 3분기', 'fr', 'write', 'B1', '작문', '작문 월 1,500단어', {
                basis: '6월 기준선 12/25(B1 경계) → 8월 말 15/25(안정적 B1, 정확도 정체)',
                sub: S('2026 3분기', 'fr', 'read', 'B1', '', '꼬마 니콜라 책 읽기 시작(짐작)')
            }),
            S('2026 4분기', 'fr', 'speak', 'A2', '말하기', '말하기·듣기', {
                now: true,
                basis: '말하기 A1 후반~A2 초반(8월 음성 세션), 11월 자평도 대화는 크게 늘지 않음',
                skills: '읽기 B1~B2 · 쓰기 B1 · 듣기 A2 · 말하기 A1~A2',
                sub: S('2026 4분기', 'fr', 'read', 'B1', '', '꼬마 니콜라 여름방학 편 읽는 중')
            })
        ]
    },
    {
        title: '일본어 시작',
        when: '2027',
        age: '만 36~37살',
        c: 'ja',
        plan: true,
        keep: [{ lang: 'fr', text: '프랑스어 매일 말하기·듣기', strong: true }],
        stones: [
            S('2027 1분기', 'ja', 'listen', 'A1', '일무따', '일무따 60강', {
                with: frDaily('2027 1분기', 'A2')
            }),
            S('2027 2분기', 'ja', 'grammar', 'A1', '일문따', '일문따 56과', {
                with: frDaily('2027 2분기', 'A2')
            }),
            S('2027 3분기', 'ja', 'speak', 'A2', '회화', '회화 매달 30번', {
                with: frDaily('2027 3분기', 'B1')
            }),
            S('2027 4분기', 'ja', 'read', 'A2', '쉬운 책', '쉬운 책 읽기', {
                with: frDaily('2027 4분기', 'B1')
            })
        ]
    },
    {
        title: '그 다음',
        when: '2028~',
        c: 'es',
        plan: true,
        stones: [S('2028', 'es', 'listen', 'A1', '스페인어', '스페인어 시작')],
        tail: '언젠가 이탈리아어·독일어·중국어'
    }
];

/** 때를 견줄 수 있는 수: 연도 × 10 + 분기(분기가 없으면 0). '1999~2000'은 시작 연도로 본다 */
export function whenOrder(when: string): number {
    const m = when.match(/^(\d{4})(?:~(?:\d{4})?)?(?: (\d)분기)?$/);
    if (!m) throw new Error(`알 수 없는 때: ${when}`);
    return Number(m[1]) * 10 + Number(m[2] ?? 0);
}
