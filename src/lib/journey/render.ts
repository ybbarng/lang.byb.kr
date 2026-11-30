/**
 * 언어 여행길 SVG 그리기(메인 색 길).
 *
 * - 큰 시대(group)는 새 줄 왼쪽에서 시작하고, 큰 시대 안의 작은 시대는 돌 사이 깃발로 나눈다.
 * - 앞줄이 오른쪽에서 끝나면 길이 크게 돌아 왼쪽으로 돌아온다(쉬어 간 때는 이 길에 적는다).
 * - 처음부터 끝까지 한 줄로 이은 길을 그 시기 메인 언어 색으로 칠한다. 깃발 자리에서 색이 부드럽게
 *   넘어가고, 지금 뒤는 옅게, 쉬어 간 때는 점선이다. 함께 이어 가는 언어는 돌 사이 작은 점으로 찍는다.
 *
 * 길 색을 칠하려면 경로 길이를 재야 해서(getPointAtLength) 브라우저에서만 부른다.
 */
import { ERAS, LANG, darkText, isGap, shade, type GapEra, type Stone, type StoneEra } from './data';
import { icon } from './icons';
import { shortMile, shortWhen } from './text';

/** 이 너비보다 좁으면 폰 배치(한 줄에 돌 넷)로 그린다 */
export const PHONE_WIDTH = 560;
/** 길이 다 그려지는 데 걸리는 시간(초). CSS의 길 그리기 움직임과 맞춘다 */
export const REVEAL_SECONDS = 2.8;

/** 경로 d의 길이와 길이 t 자리의 점. 브라우저의 SVGPathElement로 잰다 */
export type Measure = (d: string) => { length: number; pointAt: (t: number) => { x: number; y: number } };

export type Picked = { st: Stone; era: StoneEra };
export type Drawing = { svg: string; stones: Picked[]; width: number; height: number };

type Row = {
    y: number;
    ltr: boolean;
    slots: Slot[];
    plan: boolean;
    firstOfGroup: boolean;
    prevRow: Row | null;
    x: (k: number) => number;
    endX: number;
    lastOfAll: boolean;
    /** 이 줄 나머지에 놓인 쉬어 간 때(fromK칸부터 줄 끝까지 점선 길) */
    gap?: { era: GapEra; fromK: number };
};
type End = { x: number; y: number; side: 'left' | 'right' };
type Connector = {
    connector: 'return' | 'uturn' | 'slope';
    from: End;
    yRet: number;
    gap: GapEra | null;
    plan: boolean;
    /** 앞줄의 쉬어 간 때 점선이 이 굽이까지 이어진다 */
    dotted?: boolean;
};
type Slot = {
    era: StoneEra;
    st?: Stone;
    flag?: StoneEra;
    flagBefore?: StoneEra | null;
    x: number;
    y: number;
    k: number;
};
type Group = { gap: GapEra } | { key: string; eras: StoneEra[] };

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function drawJourney(
    width: number,
    measure: Measure
): Drawing {
    const W = Math.max(320, width);
    const phone = W < PHONE_WIDTH;
    const per = phone ? 4 : 7,
        M = phone ? 44 : 66,
        R = phone ? 19 : 24,
        rowH = phone ? 128 : 156;
    const RW = R * 1.3;
    // 굽이가 화면 밖으로 잘리지 않게: 3차 곡선의 바깥 끝(0.75·b)과 길 반폭이 여백 안에 든다
    const bendB = (M - 3 - RW / 2) / 0.75;
    const sp = (W - 2 * M) / (per - 1);

    // 큰 시대 묶기
    const groups: Group[] = [];
    for (const era of ERAS) {
        if (isGap(era)) {
            groups.push({ gap: era });
            continue;
        }
        const last = groups[groups.length - 1];
        if (era.group && last && 'key' in last && last.key === era.group) last.eras.push(era);
        else groups.push({ key: era.group || era.title, eras: [era] });
    }

    const rows: (Row | Connector)[] = [];
    const all: Slot[] = [];
    let y = phone ? 92 : 104;
    let pendingGap: GapEra | null = null;
    let prevEnd: End | null = null;
    let prevDotted = false;
    const consumedGaps = new Set<GapEra>();
    const lastGroup = groups[groups.length - 1];
    for (const g of groups) {
        if ('gap' in g) {
            if (!consumedGaps.has(g.gap)) pendingGap = g.gap;
            continue;
        }
        const slots: Slot[] = [];
        // 같은 언어 안의 작은 시대들은 시대마다 한 줄에 들어가면 시대마다 새 줄에서 깃발로 시작한다
        const eraRows = g.eras.length > 1 && g.eras.every((e) => e.stones.length + 1 <= per);
        g.eras.forEach((era, ei) => {
            if (ei === 0 || eraRows) slots.push({ flag: era, era, x: 0, y: 0, k: 0 });
            era.stones.forEach((st, si) =>
                slots.push({ st, era, flagBefore: !eraRows && ei > 0 && si === 0 ? era : null, x: 0, y: 0, k: 0 })
            );
        });
        const plan = !!g.eras[0].plan;
        let nRows = Math.ceil(slots.length / per);
        let perG = per;
        // 분기 기록이 여러 해에 걸친 시기는 한 줄에 한 해씩 놓는다(첫 줄은 깃발 + 첫해)
        const quarterly = slots.every((s) => !s.st || /^\d{4} \d분기$/.test(s.st.when));
        const years = new Set(slots.filter((s) => s.st).map((s) => (s.st as Stone).when.slice(0, 4)));
        let chunks: Slot[][] = [];
        if (eraRows) {
            for (const era of g.eras) chunks.push(slots.filter((s) => s.era === era));
            nRows = chunks.length;
            perG = Math.max(...chunks.map((c) => c.length));
        } else if (quarterly && years.size > 1) {
            let cur: Slot[] = [],
                curY: string | null = null;
            for (const s of slots) {
                const yv: string | null = s.st ? s.st.when.slice(0, 4) : curY;
                if (s.st && curY && yv !== curY) {
                    chunks.push(cur);
                    cur = [];
                }
                cur.push(s);
                if (s.st) curY = yv;
            }
            chunks.push(cur);
            nRows = chunks.length;
            perG = Math.max(...chunks.map((c) => c.length));
        } else {
            // 한 줄로 끝나는 시기는 칸 수를 돌 수에 맞춰(최소 넷) 다른 줄과 간격을 비슷하게 한다
            if (nRows === 1) perG = Math.min(per, Math.max(slots.length, 4));
            for (let r = 0; r < nRows; r++) chunks.push(slots.slice(r * perG, r * perG + perG));
        }
        const spG = (W - 2 * M) / (perG - 1);
        // 다음이 쉬어 간 때이고 마지막 줄에 두 칸 넘게 남으면, 쉬어 간 때를 그 줄 나머지에 점선 길로 놓는다
        const gi = groups.indexOf(g);
        const nextG = groups[gi + 1];
        const gapNext = nextG && 'gap' in nextG ? nextG.gap : null;
        const inlineGap = gapNext && chunks[nRows - 1].length + 2 <= perG ? gapNext : null;
        if (inlineGap) consumedGaps.add(inlineGap);
        let first = true;
        for (let r = 0; r < nRows; r++) {
            const ltr = r % 2 === 0;
            if (first && prevEnd) {
                // 앞줄이 줄 끝보다 일찍 끝났고 쉬어 간 때가 없으면, 꺾지 않고 S자 곡선 하나로 아래 줄 왼쪽까지 비스듬히 내려간다
                const shortEnd = prevEnd.side === 'right' && prevEnd.x < W - M - sp * 0.5;
                if (shortEnd && !pendingGap) {
                    rows.push({ connector: 'slope', from: prevEnd, yRet: 0, gap: null, plan });
                    y = prevEnd.y + rowH * 1.18;
                } else if (prevEnd.side === 'right') {
                    const yRet = prevEnd.y + rowH * (pendingGap ? 0.62 : 0.42);
                    rows.push({ connector: 'return', from: prevEnd, yRet, gap: pendingGap, plan });
                    y = yRet + rowH * (pendingGap ? 1 : 0.86) + (pendingGap ? (phone ? 34 : 24) : 0);
                } else {
                    rows.push({ connector: 'uturn', from: prevEnd, yRet: 0, gap: pendingGap, plan, dotted: prevDotted });
                    y = prevEnd.y + rowH + (pendingGap ? (phone ? 92 : 96) : 0);
                }
                pendingGap = null;
                prevDotted = false;
            }
            // 깃발로 시작하는 둘째 줄부터는 깃발 글이 윗줄 글과 닿지 않게 조금 띄운다
            if (!first && chunks[r][0]?.flag) y += phone ? 10 : 18;
            const prev = rows[rows.length - 1];
            const x = (k: number) => (ltr ? M + k * spG : W - M - k * spG);
            const row: Row = {
                y,
                ltr,
                slots: chunks[r],
                plan,
                firstOfGroup: first,
                prevRow: first ? null : (prev as Row),
                x,
                endX: x(perG - 1),
                lastOfAll: g === lastGroup && r === nRows - 1
            };
            row.slots.forEach((s, k) => {
                s.x = x(k);
                s.y = y;
                s.k = k;
                all.push(s);
            });
            // 큰 시대의 마지막 줄은 마지막 돌 조금 뒤에서 끝내 다음 언어로 짧게 돌아간다
            if (r === nRows - 1 && ltr && !inlineGap)
                row.endX = Math.min(x(row.slots.length - 1) + spG * 0.55, x(perG - 1));
            if (r === nRows - 1 && inlineGap) {
                row.gap = { era: inlineGap, fromK: row.slots.length - 1 + 0.5 };
                prevDotted = true;
            }
            rows.push(row);
            prevEnd = { x: row.endX, y, side: ltr ? 'right' : 'left' };
            y += rowH;
            first = false;
        }
    }
    const lastRow = rows[rows.length - 1] as Row;
    const H = lastRow.y + (phone ? 120 : 110);

    let labels = '',
        threads = '';
    const centerParts: string[] = [];
    const gapEnds: [number, number][][] = [];
    const stoneSlots: Slot[] = [];
    // 인생 전환점: 길 위의 작은 회색 점과 글(아래 또는 오른쪽)
    const mileDot = (x: number, y: number, text: string, where: 'below' | 'right') => {
        const [yr, ...rest] = text.split(' ');
        const name = rest.join(' ');
        threads += `<circle cx="${x}" cy="${y}" r="3.4" fill="#a8a29e" stroke="#fff" stroke-width="1.5"/>`;
        if (where === 'right') {
            labels += `<text x="${x + 10}" y="${y + 4}" font-size="10.5" fill="#a8a29e">${esc(phone ? `'${yr.slice(2, 4)} ${shortMile(name)}` : text)}</text>`;
        } else if (phone) {
            labels += `<text x="${x}" y="${y + R + 15}" text-anchor="middle" font-size="10.5" fill="#a8a29e">'${esc(yr.slice(2, 4))}</text><text x="${x}" y="${y + R + 29}" text-anchor="middle" font-size="10.5" fill="#a8a29e">${esc(shortMile(name))}</text>`;
        } else {
            labels += `<text x="${x}" y="${y + R + 15}" text-anchor="middle" font-size="10.5" fill="#a8a29e">${esc(text)}</text>`;
        }
    };

    rows.forEach((item, ri) => {
        if ('connector' in item) {
            const f = item.from,
                next = rows[ri + 1] as Row,
                nx = next.x(0),
                ny = next.y;
            const b = bendB;
            const dy = ny - f.y;
            const d =
                item.connector === 'slope'
                    ? `M${f.x},${f.y} C${f.x + b * 1.3},${f.y + dy * 0.05} ${f.x + b * 1.3},${f.y + dy * 0.45} ${(f.x + nx) / 2},${f.y + dy * 0.5} S${nx - b * 1.3},${ny} ${nx},${ny}`
                    : item.connector === 'return'
                      ? `M${f.x},${f.y} C${f.x + b},${f.y} ${f.x + b},${item.yRet} ${f.x},${item.yRet} L${nx},${item.yRet} C${nx - b},${item.yRet} ${nx - b},${ny} ${nx},${ny}`
                      : `M${f.x},${f.y} C${f.x - b},${f.y} ${f.x - b},${ny} ${nx},${ny}`;
            centerParts.push(d);
            if (item.gap || item.dotted) {
                gapEnds.push([
                    [f.x, f.y],
                    [nx, ny]
                ]);
            }
            // 쉬어 간 때가 이 굽이에 놓이면 글 없이 그동안의 전환점만 회색 점으로 찍는다
            if (item.gap) {
                const miles = item.gap.miles,
                    n = miles.length;
                miles.forEach((m, i) => {
                    // 왼쪽 굽이는 아래 줄 깃발 글과 겹치지 않게 앞쪽 70% 안에 놓는다
                    const t = ((i + 1) / (n + 1)) * (item.connector === 'return' ? 1 : 0.7);
                    if (item.connector === 'return') {
                        mileDot(f.x - (f.x - nx) * t, item.yRet, m, 'below');
                    } else {
                        // 왼쪽 굽이(조절점이 양끝 모두 f.x - b)의 t 자리
                        mileDot(f.x - 3 * t * (1 - t) * b, f.y + dy * (3 * t * t - 2 * t * t * t), m, 'right');
                    }
                });
            }
            return;
        }
        const row = item;
        // 줄 안의 길(같은 큰 시대의 이전 줄에서 돌아 들어오는 굽이 포함)
        let d = '';
        if (row.prevRow) {
            const p = row.prevRow,
                px = p.endX,
                bb = (p.ltr ? 1 : -1) * bendB;
            d += `M${px},${p.y} C${px + bb},${p.y} ${px + bb},${row.y} ${row.x(0)},${row.y} `;
        } else d += `M${row.x(0)},${row.y} `;

        // 함께 이어 가는 언어는 돌 사이 길 위에 작은 점으로 군데군데 찍는다
        const rowKeep = row.slots.find((s) => s.st)?.era.keep || [];
        if (rowKeep.length) {
            const inRow = row.slots.filter((s) => s.st);
            const r0 = phone ? 3.6 : 4.6;
            inRow.forEach((s, k) => {
                const last = k + 1 >= inRow.length;
                const mx = last ? s.x + (row.ltr ? 1 : -1) * (R + 13) : (s.x + inRow[k + 1].x) / 2;
                rowKeep.forEach((kp, j) => {
                    const ox = (j - (rowKeep.length - 1) / 2) * r0 * 2.6;
                    threads += `<circle cx="${mx + ox}" cy="${row.y}" r="${r0}" fill="${
                        LANG[kp.lang].color
                    }" stroke="#fff" stroke-width="1.5" ${row.plan ? 'opacity=".75"' : ''}><title>${esc(
                        kp.text
                    )}</title></circle>`;
                });
            });
            if (row.firstOfGroup) {
                const keepText = rowKeep
                    .map((k) => `<tspan fill="${LANG[k.lang].color}">●</tspan> ${esc(k.text)}`)
                    .join('  ');
                labels += `<text x="${M - R}" y="${row.y + R + (phone ? 34 : 50)}" font-size="${
                    phone ? 10.5 : 12
                }" fill="#64748b">${keepText}</text>`;
            }
        }
        // 맨 끝 길은 "언젠가"로 옅은 점선이 이어진다
        if (row.lastOfAll) {
            const x1 = row.ltr ? W - M : M;
            if (Math.abs(x1 - row.endX) > 10)
                labels += `<line class="late" x1="${
                    row.endX + (row.ltr ? RW / 2 + 6 : -RW / 2 - 6)
                }" x2="${x1}" y1="${row.y}" y2="${
                    row.y
                }" stroke="#cfc6b2" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 11"/>`;
        }
        d += `L${row.endX},${row.y}`;
        centerParts.push(d);
        // 줄 나머지에 놓인 쉬어 간 때: 점선 구간과 그동안의 전환점
        if (row.gap) {
            const gx = row.x(row.gap.fromK);
            gapEnds.push([
                [gx, row.y],
                [row.endX, row.y]
            ]);
            const miles = row.gap.era.miles,
                n = miles.length;
            miles.forEach((m, i) => mileDot(gx + ((row.endX - gx) * (i + 1)) / (n + 1), row.y, m, 'below'));
        }

        const drawFlag = (era: StoneEra, x: number, fwdDefault: boolean) => {
            const c = LANG[era.c].color,
                poleTop = row.y - R * 1.7;
            const whenText = `${era.when}${era.age ? ' · ' + era.age : ''}${era.plan ? ' · 계획' : ''}`;
            const est = Math.max(
                era.title.length * (phone ? 20 : 25) * 0.95,
                whenText.length * (phone ? 12 : 13) * 0.62
            );
            let fwd = fwdDefault;
            if (fwd && x + est > W - 4) fwd = false;
            if (!fwd && x - est < 4) fwd = true;
            const anchor = fwd ? 'start' : 'end',
                tx = fwd ? x - 4 : x + 4;
            labels += `<line x1="${x}" x2="${x}" y1="${row.y + 4}" y2="${poleTop}" stroke="#8a7d63" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M${x},${poleTop} l${R * 0.95},${R * 0.32} l-${R * 0.95},${R * 0.32}z" fill="${c}"/>
        <g class="hand"><text x="${tx}" y="${poleTop - (phone ? 22 : 26)}" text-anchor="${anchor}" font-size="${
                phone ? 20 : 25
            }" fill="${c}">${esc(era.title)}</text>
        <text x="${tx}" y="${poleTop - 7}" text-anchor="${anchor}" font-size="${
                phone ? 12 : 13
            }" fill="#64748b" style="font-family:system-ui">${esc(whenText)}</text></g>`;
        };

        row.slots.forEach((s) => {
            if (s.flag) drawFlag(s.flag, s.x, row.ltr);
            if (s.flagBefore)
                drawFlag(
                    s.flagBefore,
                    s.k === 0
                        ? s.x - (row.ltr ? 1 : -1) * Math.min(sp / 2, M * 0.8)
                        : s.x - ((row.ltr ? 1 : -1) * sp) / 2,
                    row.ltr
                );
            // 인생 전환점: 출발점과 돌 사이의 작은 점
            if (s.flag && s.flag.start) {
                const [sy, ...st2] = s.flag.start.split(' ');
                labels += `<circle cx="${s.x}" cy="${s.y}" r="${
                    phone ? 5 : 6
                }" fill="#fff" stroke="#8a7d63" stroke-width="2.5"/>
          <text x="${s.x}" y="${s.y + R + 15}" text-anchor="middle" font-size="10.5" fill="#a8a29e">${esc(
              phone ? sy.slice(0, 4) : sy
          )}</text>
          <text x="${s.x}" y="${s.y + R + 29}" text-anchor="middle" font-size="10.5" fill="#a8a29e">${esc(
              st2.join(' ')
          )}</text>`;
            }
            if (s.st && s.st.mileBefore) {
                const dir = row.ltr ? 1 : -1,
                    mx = s.x - (dir * sp) / 2;
                const [yr, ...rest] = s.st.mileBefore.split(' ');
                threads += `<circle cx="${mx}" cy="${s.y}" r="3.4" fill="#a8a29e" stroke="#fff" stroke-width="1.5"/>`;
                labels += phone
                    ? `<text x="${mx}" y="${s.y + R + 15}" text-anchor="middle" font-size="10.5" fill="#a8a29e">'${yr.slice(
                          2,
                          4
                      )}</text><text x="${mx}" y="${
                          s.y + R + 29
                      }" text-anchor="middle" font-size="10.5" fill="#a8a29e">${esc(
                          shortMile(rest.join(' '))
                      )}</text>`
                    : `<text x="${mx}" y="${
                          s.y + R + 15
                      }" text-anchor="middle" font-size="10.5" fill="#a8a29e">${esc(yr)} ${esc(
                          rest.join(' ')
                      )}</text>`;
            }
            if (s.st) stoneSlots.push(s);
        });
    });

    const tail = ERAS.map((e) => (isGap(e) ? undefined : e.tail)).filter(Boolean)[0];
    if (tail)
        labels += `<text class="hand late" x="${W - M + R}" y="${
            lastRow.y + (phone ? R + 70 : 34)
        }" text-anchor="end" font-size="${phone ? 16 : 19}" fill="#94a3b8">${esc(tail)} ☁</text>`;

    // 메인 색 길: 이은 길을 3px마다 점으로 찍어 구간마다 색을 정한다
    const d = centerParts.map((p, k) => (k === 0 ? p : p.replace(/^M[^A-Za-z]*/, ''))).join(' ');
    const { length, pointAt } = measure(d);
    const n = Math.max(2, Math.ceil(length / 3));
    const pts: [number, number][] = [];
    for (let i = 0; i <= n; i++) {
        const p = pointAt((length * i) / n);
        pts.push([p.x, p.y]);
    }
    const near = (x: number, yy: number) => {
        let bi = 0,
            bd = Infinity;
        pts.forEach(([px, py], i) => {
            const dd = (px - x) ** 2 + (py - yy) ** 2;
            if (dd < bd) {
                bd = dd;
                bi = i;
            }
        });
        return bi;
    };
    const keys: { i: number; c: string }[] = [];
    for (const era of ERAS) {
        if (isGap(era)) continue;
        const fs = all.find((s) => s.flag === era);
        if (fs) keys.push({ i: near(fs.x, fs.y), c: LANG[era.c].color });
    }
    keys.sort((a, b) => a.i - b.i);
    const gapRanges = gapEnds.map(([a, b]) => [near(a[0], a[1]), near(b[0], b[1])]);
    const nowSlot = all.find((s) => s.st?.now);
    const nowIdx = nowSlot ? near(nowSlot.x, nowSlot.y) : pts.length;
    const B = Math.round(60 / 3);
    const colorAt = (i: number) => {
        let k = 0;
        while (k + 1 < keys.length && keys[k + 1].i <= i) k++;
        const cur = keys[k],
            next = keys[k + 1];
        // 다음 깃발 앞 B칸부터 섞기 시작해 깃발에서 다음 색이 된다
        if (next && i > next.i - B) {
            const t = Math.round(((i - (next.i - B)) / B) * 5) * 20;
            return `color-mix(in srgb, ${next.c} ${t}%, ${cur.c})`;
        }
        return cur.c;
    };
    const keyAt = (i: number) => {
        let k = 0;
        while (k + 1 < keys.length && keys[k + 1].i <= i) k++;
        return keys[k].c;
    };
    const styleAt = (i: number) =>
        gapRanges.some(([a, b]) => i >= a && i <= b) ? 'gap' : i > nowIdx ? 'future' : 'past';
    let road = '';
    const flush = (a: number, b: number) => {
        const st = styleAt(a),
            base = colorAt(a),
            seg = pts.slice(a, b + 1);
        if (seg.length < 2) return;
        const pd = 'M' + seg.map(([x, yy]) => `${x.toFixed(1)},${yy.toFixed(1)}`).join(' L');
        // 쉬어 간 때는 그때까지 아는 말(앞 시기 언어) 색의 점선
        if (st === 'gap')
            road += `<path d="${pd}" fill="none" stroke="color-mix(in srgb, ${keyAt(a)} 55%, #fbf8f1)" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 9"/>`;
        else
            road += `<path d="${pd}" fill="none" stroke="color-mix(in srgb, ${base} ${
                st === 'future' ? 16 : 34
            }%, #fbf8f1)" stroke-width="${RW}" stroke-linecap="round" stroke-linejoin="round"/>`;
    };
    let runStart = 0;
    for (let i = 1; i < pts.length; i++) {
        const st = styleAt(i);
        if (st !== styleAt(runStart) || (st !== 'gap' && colorAt(i) !== colorAt(runStart))) {
            flush(runStart, i);
            runStart = i;
        }
    }
    flush(runStart, pts.length - 1);

    // 돌: 길이 닿는 때에 맞춰 놓인다
    const stones = stoneSlots
        .map((s, i) => {
            const delay = (near(s.x, s.y) / pts.length) * REVEAL_SECONDS + 0.05;
            return stoneSvg(s.st as Stone, s.era, s.x, s.y, R, phone, i, delay);
        })
        .join('');

    const reveal = `<mask id="reveal" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><path class="reveal" d="${d}" pathLength="1" fill="none" stroke="#fff" stroke-width="90" stroke-linecap="round"/></mask>`;
    const svg = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="언어 공부 여행길"><defs>${reveal}</defs><g mask="url(#reveal)">${road}${threads}</g>${labels}${stones}</svg>`;
    return {
        svg,
        stones: stoneSlots.map((s) => ({ st: s.st as Stone, era: s.era })),
        width: W,
        height: H
    };
}

function stoneSvg(
    st: Stone,
    era: StoneEra,
    cx: number,
    cy: number,
    R: number,
    phone: boolean,
    i: number,
    delay: number
) {
    const plan = era.plan,
        fill = plan ? '#fff' : shade(st.lang, st.lv);
    const stroke = plan
        ? `stroke="${shade(st.lang, 'B2')}" stroke-width="2.5" stroke-dasharray="5 4"`
        : `stroke="#fff" stroke-width="3"`;
    const color = LANG[st.lang].color;
    let g = '';
    if (st.now)
        g += `<circle class="ring" cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${color}" stroke-width="3"/>`;
    g += `<g class="stone${st.now ? ' sel' : ''}" data-i="${i}" style="animation-delay:${delay}s">
    <circle class="body" cx="${cx}" cy="${cy}" r="${R}" fill="${fill}" ${stroke}/>
    ${icon(st.skill, cx, cy, R * 1.05, plan || darkText(st.lv) ? color : '#fff', phone ? 1.7 : 2)}`;
    if (st.sub) {
        const sx = cx + R * 0.82,
            sy = cy - R * 0.82,
            sr = R * 0.48;
        g += `<circle cx="${sx}" cy="${sy}" r="${sr}" fill="${shade(
            st.sub.lang,
            st.sub.lv
        )}" stroke="#fff" stroke-width="2" ${plan ? 'opacity=".75"' : ''}/>
      ${icon(
          st.sub.skill,
          sx,
          sy,
          sr * 1.25,
          darkText(st.sub.lv) ? LANG[st.sub.lang].color : '#fff',
          1.3
      )}`;
    }
    g += `<text x="${cx}" y="${cy + R + 15}" text-anchor="middle" font-size="11" fill="#64748b">${esc(
        shortWhen(st.when)
    )}</text>`;
    if (!phone)
        g += `<text x="${cx}" y="${cy + R + 30}" text-anchor="middle" font-size="12" fill="#334155">${esc(
            st.s
        )}</text>`;
    if (st.mile)
        g += `<text x="${cx}" y="${cy + R + (phone ? 29 : 45)}" text-anchor="middle" font-size="10.5" fill="#a8a29e">· ${esc(
            phone ? shortMile(st.mile) : st.mile
        )}</text>`;
    g += `</g>`;
    if (st.now)
        g += `<g class="bob"><text x="${cx}" y="${cy - R - 12}" text-anchor="middle" font-size="${
            phone ? 15 : 17
        }" class="hand" fill="${color}">지금 여기!</text></g>`;
    return g;
}
