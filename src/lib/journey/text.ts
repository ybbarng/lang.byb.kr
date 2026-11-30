import { SKILL, type Stone } from './data';

/** 돌 아래 짧은 때: '2023 2분기' → "'23 2Q", '1999~2000' → "'99~'00", '2009' → "'09" */
export const shortWhen = (when: string) =>
    when
        .replace(/^20(\d\d) (\d)분기$/, "'$1 $2Q")
        .replace(/^(19|20)(\d\d)~(19|20)?(\d\d)$/, "'$2~'$4")
        .replace(/^20(\d\d)$/, "'$1");

/** 폰의 좁은 칸에 맞춘 짧은 전환점 이름 */
const SHORT: Record<string, string> = {
    '초등학교 입학': '초등 입학',
    '중학교 입학': '중학 입학',
    '고등학교 입학': '고교 입학',
    '대학교 입학': '대학 입학',
    '첫 회사 입사': '첫 회사'
};
export const shortMile = (t: string) => SHORT[t] ?? t;

/** 정보 칸 셋째 줄: 기능·수준과 근거, 곁들임, 함께 */
export function stoneDetail(st: Stone): string {
    let out = `${SKILL[st.skill]} ${st.lv}쯤${st.basis ? ` (${st.basis})` : ' (짐작)'}`;
    if (st.sub) out += ` · 곁들임: ${st.sub.text}`;
    if (st.with) out += ` · 함께: ${st.with.text}(${SKILL[st.with.skill]} ${st.with.lv}쯤)`;
    return out;
}
