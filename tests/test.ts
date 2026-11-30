import { expect, test } from '@playwright/test';

test('홈에 배우는 말·곧 시작할 말·언젠가 배울 말이 보인다', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('세상의 말을, 하나씩 내 것으로');
    await expect(page.getByTestId('lang-fr-site')).toHaveAttribute('href', 'https://study-fr.byb.kr');
    // 일본어가 "곧 시작"인지 "배우는 중"인지는 날짜로 바뀐다. 그 판단은 단위 시험(languages.test.ts)이 본다
    await expect(page.getByTestId('lang-ja')).toContainText('日本語');
    await expect(page.getByTestId('lang-es')).toContainText('Español');
});

test('홈 맨 아래에 언어 여행길로 가는 링크가 있다', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: '내 언어 여행길 보기' })).toHaveAttribute(
        'href',
        '/journey'
    );
});

test('언어 여행길에 분기마다 돌이 그려지고 처음엔 지금 돌이 정보 칸에 나온다', async ({ page }) => {
    await page.goto('/journey');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('내 언어 여행길');
    // 영어 6 + 프랑스어 15 + 일본어 4 + 스페인어 1
    await expect(page.locator('.journey-map .stone')).toHaveCount(26);
    await expect(page.locator('.journey-map .stone.sel')).toHaveCount(1);
    const info = page.getByTestId('journey-info');
    await expect(info).toContainText('2026 4분기 · 프랑스어와 함께');
    await expect(info).toContainText('지금 프랑스어 기능별');
});

test('언어 여행길의 돌을 누르면 그 분기 내용이 정보 칸에 나온다', async ({ page }) => {
    await page.goto('/journey');
    await page.locator('.journey-map .stone').first().click();
    const info = page.getByTestId('journey-info');
    await expect(info).toContainText('1999~2000 · 학교 다닐 때');
    await expect(info).toContainText('곁들임: 아버지가 사 주신 영어사전 뒤적이며 놀기');
    await expect(page.locator('.journey-map .stone.sel')).toHaveAttribute('data-i', '0');
});

test('프랑스어 카드의 숫자 듣기 연습은 study-fr의 숫자 화면을 가리킨다', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: '숫자 듣기 연습' })).toHaveAttribute(
        'href',
        'https://study-fr.byb.kr/numbers'
    );
});
