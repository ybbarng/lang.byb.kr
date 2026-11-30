import { describe, expect, it } from 'vitest';
import type { Stone } from './data';
import { shortMile, shortWhen, stoneDetail } from './text';

describe('shortWhen', () => {
    it('분기는 두 자리 연도와 Q로 줄인다', () => {
        expect(shortWhen('2023 2분기')).toBe("'23 2Q");
    });

    it('여러 해는 두 자리 연도 둘로 줄인다(세기가 바뀌어도)', () => {
        expect(shortWhen('1999~2000')).toBe("'99~'00");
    });

    it('한 해는 두 자리 연도로 줄인다', () => {
        expect(shortWhen('2009')).toBe("'09");
    });
});

describe('shortMile', () => {
    it('폰에서는 긴 전환점 이름을 줄인다', () => {
        expect(shortMile('고등학교 입학')).toBe('고교 입학');
    });

    it('줄일 이름이 없으면 그대로 둔다', () => {
        expect(shortMile('태어남')).toBe('태어남');
    });
});

describe('stoneDetail', () => {
    const base: Stone = { when: '2027 1분기', lang: 'ja', skill: 'listen', lv: 'A1', s: '', text: '일무따' };

    it('근거가 없으면 짐작이라고 적는다', () => {
        expect(stoneDetail(base)).toBe('듣기 A1쯤 (짐작)');
    });

    it('근거와 곁들임, 함께 공부를 차례로 잇는다', () => {
        const st: Stone = {
            ...base,
            basis: '진단',
            sub: { ...base, skill: 'read', text: '쉬운 책' },
            with: { ...base, lang: 'fr', skill: 'speak', lv: 'A2', text: '프랑스어 말하기' }
        };
        expect(stoneDetail(st)).toBe(
            '듣기 A1쯤 (진단) · 곁들임: 쉬운 책 · 함께: 프랑스어 말하기(말하기 A2쯤)'
        );
    });
});
