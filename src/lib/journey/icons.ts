import type { Skill } from './data';

/** 손그림 선 아이콘(24칸 기준 경로). 공부 방법 여덟과 쉼(달)·꿈(구름) */
export const ICON: Record<Skill | 'cloud' | 'moon', string> = {
    class: 'M4 20V10l8-5 8 5v10 M9 20v-5h6v5 M12 5V2l3 1-3 1 M3 20h18',
    test: 'M6 3h9l3 3v15H6z M15 3v3h3 M9 13l2 2 4-4',
    read: 'M3 6c3-1.5 6-1.5 9 0v13c-3-1.5-6-1.5-9 0z M21 6c-3-1.5-6-1.5-9 0v13c3-1.5 6-1.5 9 0z',
    word: 'M4 5h16v14H4z M7 16l2.5-7 2.5 7 M8 14h3 M17.5 12.5v3.5 M17.5 14.2a1.6 1.6 0 1 1-.01 0',
    listen: 'M4 15v-3a8 8 0 0 1 16 0v3 M4 15h3v5H5a1 1 0 0 1-1-1z M20 15h-3v5h2a1 1 0 0 0 1-1z',
    grammar: 'M5 5h5a2 2 0 1 1 4 0h5v5a2 2 0 1 1 0 4v5h-5a2 2 0 1 0-4 0H5v-5a2 2 0 1 0 0-4z',
    write: 'M4 20l1-4L16 5l3 3L8 19z M14 7l3 3 M4 20h6',
    speak: 'M4 5h16v11H10l-4 4v-4H4z M8 9h8 M8 12h5',
    cloud: 'M7 18h10a4 4 0 0 0 .5-8A5.5 5.5 0 0 0 7 9.5 4.3 4.3 0 0 0 7 18z',
    moon: 'M15 4a8 8 0 1 0 5 13A7 7 0 0 1 15 4z'
};

export type IconName = keyof typeof ICON;

/**
 * SVG 안에 넣을 아이콘. cx, cy 가운데, size 화면 크기, w 화면에서의 선 굵기.
 * 손떨림 필터 `#rough`는 페이지에 한 번 정의해 둔다.
 */
export const icon = (k: IconName, cx: number, cy: number, size: number, color: string, w = 1.9) =>
    `<g transform="translate(${cx - size / 2},${cy - size / 2}) scale(${size / 24})" filter="url(#rough)"><path d="${
        ICON[k]
    }" fill="none" stroke="${color}" stroke-width="${
        (w * 24) / size
    }" stroke-linecap="round" stroke-linejoin="round"/></g>`;

/** 글 사이에 넣는 아이콘 하나짜리 SVG */
export const iconSvg = (k: IconName, size: number, color: string, w?: number) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="display:inline;vertical-align:-3px" aria-hidden="true">${icon(
        k,
        size / 2,
        size / 2,
        size,
        color,
        w
    )}</svg>`;
