import { describe, expect, it } from 'vitest';
import { LANGUAGES } from '$lib/languages';
import { ERAS, LANG, LEVELS, SKILL, isGap, whenOrder, type Stone } from './data';

const stoneEras = ERAS.filter((e) => !isGap(e)).map((e) => e as Exclude<typeof e, { gap: string }>);
const stones = stoneEras.flatMap((e) => e.stones);
/** 돌과 그 돌에 딸린 곁들임·함께 공부까지 */
const everyStone = stones.flatMap((st) => [st, st.sub, st.with].filter((x): x is Stone => !!x));

describe('언어 여행길 기록', () => {
    it('시대는 시작한 때 순서로 놓여 있다', () => {
        const starts = ERAS.map((e) => whenOrder(e.when));
        expect(starts).toEqual([...starts].sort((a, b) => a - b));
    });

    it('돌은 처음부터 끝까지 때가 앞서는 순서로 놓여 있고 같은 때가 두 번 나오지 않는다', () => {
        const order = stones.map((st) => whenOrder(st.when));
        for (let i = 1; i < order.length; i++) {
            expect(order[i], `${stones[i - 1].when} 다음 ${stones[i].when}`).toBeGreaterThan(order[i - 1]);
        }
    });

    it('곁들임과 함께 공부는 본 돌과 같은 때다', () => {
        for (const st of stones) {
            for (const extra of [st.sub, st.with]) if (extra) expect(extra.when).toBe(st.when);
        }
    });

    it('모든 돌의 언어·공부 방법·수준은 정해 둔 값 가운데 하나다', () => {
        for (const st of everyStone) {
            expect(Object.keys(LANG), st.text).toContain(st.lang);
            expect(Object.keys(SKILL), st.text).toContain(st.skill);
            expect(LEVELS, st.text).toContain(st.lv);
        }
    });

    it("'지금' 돌은 2026년 4분기 프랑스어 말하기 하나뿐이다", () => {
        const now = everyStone.filter((st) => st.now);
        expect(now.map((st) => [st.when, st.lang, st.skill])).toEqual([['2026 4분기', 'fr', 'speak']]);
    });

    it('2027년부터는 계획이고 그 전은 계획이 아니다', () => {
        const planned = stoneEras.filter((e) => e.plan).map((e) => e.when);
        expect(planned).toEqual(['2027', '2028~']);
    });

    it('함께 이어 가는 언어는 2027년 프랑스어 매일 말하기·듣기뿐이다', () => {
        const keeps = stoneEras.flatMap((e) => (e.keep ?? []).map((k) => [e.when, k.lang, k.text]));
        expect(keeps).toEqual([['2027', 'fr', '프랑스어 매일 말하기·듣기']]);
    });

    it('프랑스어·일본어·스페인어 이름과 색은 홈 언어 목록과 같다', () => {
        for (const code of ['fr', 'ja', 'es'] as const) {
            const home = LANGUAGES.find((l) => l.code === code);
            expect(LANG[code]).toEqual({ name: home?.korean, color: home?.accent });
        }
    });
});

describe('whenOrder', () => {
    it('분기는 같은 해 안에서 차례를 정한다', () => {
        expect(whenOrder('2024 3분기')).toBe(20243);
    });

    it('여러 해에 걸친 때는 시작 연도로 본다', () => {
        expect(whenOrder('1999~2000')).toBe(19990);
        expect(whenOrder('2028~')).toBe(20280);
    });

    it('알 수 없는 꼴의 때는 오류를 낸다', () => {
        expect(() => whenOrder('작년 봄')).toThrow('알 수 없는 때: 작년 봄');
    });
});
