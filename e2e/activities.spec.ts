import { expect, test, type Page } from '@playwright/test';

test.use({ locale: 'he-IL' });
const LOCALES = ['', '/en', '/ar', '/de', '/es', '/ru', '/zh'];
const PRINTABLES = ['color-by-answer', 'number-pyramids', 'sudoku-for-kids', 'magic-squares', 'multiplication-bingo', 'multiplication-flash-cards', 'certificate'];

/** Pages in print whose content is taller or wider than the A4 sheet. */
const overflowing = (page: Page) => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.worksheet-page')].flatMap((sheet, i) => {
    const body = sheet.querySelector<HTMLElement>('.worksheet-exercises')!;
    return body.scrollHeight > body.clientHeight + 1 || body.scrollWidth > body.clientWidth + 1 || sheet.scrollHeight > sheet.clientHeight + 1 ? [`page ${i + 1}: ${body.scrollWidth}x${body.scrollHeight} in ${body.clientWidth}x${body.clientHeight}`] : [];
}));

for (const locale of LOCALES) {
    test(`workbooks ${locale || 'he'}: every page fits A4 for every grade`, async ({ page }) => {
        for (const grade of [1, 2, 3, 4, 5, 6]) {
            await page.goto(`${locale}/workbook/grade-${grade}`);
            await expect(page.locator('.worksheet-ready-words li')).toHaveCount(4);
            await page.emulateMedia({ media: 'print' });
            expect(await page.locator('.worksheet-page').count()).toBeGreaterThan(18);
            expect(await overflowing(page), `grade ${grade}`).toEqual([]);
            await page.emulateMedia({ media: 'screen' });
        }
    });

    test(`printables ${locale || 'he'}: fit A4 and show no raw message keys`, async ({ page }) => {
        for (const slug of PRINTABLES) {
            await page.goto(`${locale}/printables/${slug}`);
            await page.emulateMedia({ media: 'print' });
            await expect(page.locator('.worksheet-page').first()).toBeVisible();
            expect(await overflowing(page), slug).toEqual([]);
            await page.emulateMedia({ media: 'screen' });
            expect(await page.locator('body').innerText()).not.toContain('landing.');
        }
    });
}

test('workbook: chosen skills, the name and the certificate shape the printout', async ({ page }) => {
    await page.goto('/en/workbook/grade-1');
    // The static HTML holds the first pages only; the rest appear once the page is live.
    await expect(page.locator('.worksheet-ready-words li')).toHaveCount(4);
    const before = await page.locator('.worksheet-page').count();
    await page.getByLabel(/Name on the cover/).fill('Noa');
    await expect(page.locator('.worksheet-cover')).toContainText('Noa');
    await page.getByRole('checkbox', { name: 'Certificate' }).uncheck();
    await expect(page.locator('.worksheet-page')).toHaveCount(before - 1);
});

test('daily challenge: a finished day starts a streak that survives a reload', async ({ page }) => {
    await page.goto('/en/daily');
    await page.getByRole('button', { name: 'Grade 1' }).click();
    await page.getByRole('button', { name: 'Start', exact: true }).click();
    for (let i = 1; i <= 8; i++) {
        await expect(page.getByText(`Question ${i} of 8`)).toBeVisible();
        const input = page.locator('main form input');
        if (await input.count()) { await input.fill('5'); await input.press('Enter'); }
        else await page.getByRole('button', { name: '=', exact: true }).click();
        await page.getByRole('button', { name: i === 8 ? 'See result' : 'Next question' }).click();
    }
    await expect(page.getByText(/out of 8 correct/)).toBeVisible();
    await expect(page.getByText('Days in a row: 1')).toBeVisible();
    await page.reload();
    await expect(page.getByText('Days in a row: 1')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Practise again' })).toBeVisible();
});
