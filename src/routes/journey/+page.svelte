<script lang="ts">
    import { onMount } from 'svelte';
    import { ERAS, LANG, LEVELS, SKILL, darkText, isGap, shade, type LangCode, type Skill } from '$lib/journey/data';
    import { iconSvg } from '$lib/journey/icons';
    import { drawJourney, type Measure, type Picked } from '$lib/journey/render';
    import { stoneDetail } from '$lib/journey/text';
    import '$lib/journey/journey.css';

    const TITLE = '내 언어 여행길';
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
    let picked: Picked = nowPick();
    $: st = picked.st;
    $: era = picked.era;

    let map: HTMLDivElement;
    let measurePath: SVGPathElement;
    let drawnStones: Picked[] = [];
    let drawnWidth = 0;

    const measure: Measure = (d) => {
        measurePath.setAttribute('d', d);
        return {
            length: measurePath.getTotalLength(),
            pointAt: (t) => measurePath.getPointAtLength(t)
        };
    };

    function render() {
        const drawing = drawJourney(map.clientWidth, measure);
        map.innerHTML = drawing.svg;
        drawnStones = drawing.stones;
        drawnWidth = map.clientWidth;
        // 다시 그려도 고른 돌 표시는 지킨다
        const i = drawnStones.findIndex((p) => p.st === picked.st);
        map.querySelectorAll('.stone.sel').forEach((el) => el.classList.remove('sel'));
        map.querySelector(`.stone[data-i="${i}"]`)?.classList.add('sel');
    }

    function onMapClick(event: MouseEvent) {
        const el = (event.target as Element).closest<SVGGElement>('.stone');
        if (!el) return;
        map.querySelectorAll('.stone.sel').forEach((x) => x.classList.remove('sel'));
        el.classList.add('sel');
        picked = drawnStones[Number(el.dataset.i)];
    }

    onMount(() => {
        render();
        // 폰은 주소창이 숨을 때도 resize가 와서, 너비가 바뀔 때만 다시 그린다
        let timer: ReturnType<typeof setTimeout>;
        const onResize = () => {
            clearTimeout(timer);
            timer = setTimeout(() => {
                if (map.clientWidth !== drawnWidth) render();
            }, 150);
        };
        addEventListener('resize', onResize);
        return () => {
            clearTimeout(timer);
            removeEventListener('resize', onResize);
        };
    });
</script>

<svelte:head>
    <title>{TITLE} · lang.byb.kr</title>
    <meta
        name="description"
        content="살아온 때마다 어떤 언어를 어떻게 공부했는지, 분기마다 돌 하나로 놓은 여행길"
    />
    <meta name="theme-color" content="#fbf8f1" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gaegu:wght@400;700&display=swap" />
</svelte:head>

<!-- 손떨림 필터와 경로 길이를 재는 데 쓰는 보이지 않는 SVG -->
<svg width="0" height="0" class="defs" aria-hidden="true">
    <defs>
        <filter id="rough">
            <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3" />
            <feDisplacementMap in="SourceGraphic" scale="1.2" />
        </filter>
    </defs>
    <path bind:this={measurePath} />
</svg>

<div class="paper">
    <div class="wrap">
        <a
            href="/"
            class="inline-flex min-h-[2.75rem] items-center text-sm font-medium tracking-wide text-slate-500 hover:text-slate-700"
            data-testid="journey-home">← lang.byb.kr · 나의 언어 공부</a
        >
        <h1 class="hand">{TITLE}</h1>
        <p class="sub">
            돌 하나가 한 분기예요. 색은 언어, 돌 위 그림은 그때 공부한 방법, 진하기는 그 방법(읽기·말하기…)으로
            쟀을 때의 수준. 돌을 누르면 아래에 자세히 나와요.
        </p>
        <div class="keys">
            {#each langs as code}
                <span
                    >{LANG[code].name}<span class="shades"
                        >{#each LEVELS as lv}<i style="background:{shade(code, lv)}" title={lv} />{/each}</span
                    ></span
                >
            {/each}
            <span class="muted">← 연할수록 초급(A1), 진할수록 높은 수준</span>
            <div class="emos">
                {#each skills as [k, name]}
                    <!-- 아이콘은 이 저장소 코드가 만든 고정 SVG 문자열이다 -->
                    <!-- eslint-disable-next-line svelte/no-at-html-tags -->
                    <span>{@html iconSvg(k, 18, '#334155', 1.6)} {name}</span>
                {/each}
                <span><i class="mile-dot" /> 인생 전환점(입학·입사)</span>
            </div>
        </div>
        <!-- svelte-ignore a11y-click-events-have-key-events a11y-no-static-element-interactions -->
        <div class="journey-map" bind:this={map} on:click={onMapClick} data-testid="journey-map" />
        <div class="info" data-testid="journey-info" aria-live="polite">
            <div class="big" style="background:{shade(st.lang, st.lv)}">
                <!-- eslint-disable-next-line svelte/no-at-html-tags -->
                {@html iconSvg(st.skill, 28, darkText(st.lv) ? LANG[st.lang].color : '#fff', 2.2)}
            </div>
            <div>
                <div class="t1">{st.when} · {era.title}{era.plan ? ' · 계획' : ''}</div>
                <div class="t2">{st.text}</div>
                <div class="t1">{stoneDetail(st)}</div>
                {#if st.skills}
                    <div class="t1 strong">지금 {LANG[st.lang].name} 기능별: {st.skills}</div>
                {/if}
            </div>
        </div>
        <p class="note">2027년부터는 계획이고, 2026년 전 수준은 짐작이에요.</p>
    </div>
</div>

<style>
    .defs {
        position: absolute;
    }
    .paper {
        min-height: 100vh;
        color: #1e293b;
        word-break: keep-all;
        font: 15px/1.6 system-ui, -apple-system, 'Apple SD Gothic Neo', sans-serif;
        background-color: #fbf8f1;
        background-image: repeating-linear-gradient(
            to bottom,
            transparent 0 31px,
            rgb(70 110 180 / 0.13) 31px 32px
        );
    }
    .wrap {
        max-width: 1000px;
        margin: 0 auto;
        padding: 28px 16px 80px;
    }
    .hand {
        font-family: 'Gaegu', ui-rounded, system-ui, sans-serif;
        font-weight: 700;
    }
    h1 {
        font-size: 2.3rem;
        line-height: 1.15;
        margin: 0;
    }
    .sub {
        color: #64748b;
        margin: 0.3rem 0 0;
    }
    .keys {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem 1.4rem;
        margin-top: 1rem;
        font-size: 0.82rem;
        color: #475569;
        align-items: center;
    }
    .muted {
        color: #64748b;
    }
    .shades {
        display: inline-flex;
        gap: 2px;
        margin-left: 0.35rem;
        vertical-align: middle;
    }
    .shades i {
        width: 14px;
        height: 14px;
        border-radius: 50%;
        display: inline-block;
    }
    /* 길 위 인생 전환점과 같은 회색 점 */
    .mile-dot {
        display: inline-block;
        width: 8px;
        height: 8px;
        margin: 0 0.25rem 0 0.2rem;
        border-radius: 50%;
        background: #a8a29e;
        vertical-align: 1px;
    }
    .emos {
        flex-basis: 100%;
    }
    .emos span {
        margin-right: 0.7rem;
        white-space: nowrap;
    }
    .journey-map {
        margin-top: 18px;
        position: relative;
    }
    .info {
        position: sticky;
        bottom: 12px;
        margin: 18px auto 0;
        max-width: 520px;
        background: #fff;
        border-radius: 16px;
        padding: 12px 16px;
        box-shadow: 0 6px 24px rgb(30 40 60 / 0.14);
        display: flex;
        gap: 12px;
        align-items: center;
    }
    .big {
        font-size: 2rem;
        width: 3rem;
        height: 3rem;
        border-radius: 50%;
        display: grid;
        place-items: center;
        flex: none;
    }
    .t1 {
        font-size: 0.8rem;
        color: #64748b;
    }
    .t1.strong {
        color: #334155;
    }
    .t2 {
        font-weight: 700;
    }
    .note {
        margin-top: 28px;
        color: #64748b;
        font-size: 0.82rem;
    }
</style>
