import {test, expect} from '@playwright/test';

test.describe('Wikipedia tests', {tag: '@wiki'}, () => {
    test.describe("Should load the Wikipedia page and check the title", () => {
        test('Should load the Wikipedia page and check the title', async ({page}) => {
            await page.goto('https://www.wikipedia.org/');
            await expect(page).toHaveTitle(/Wikipedia/);
        });
    });
})

