import { test, expect } from '@playwright/test';

const TEST_EMAIL = 'test@gmail.com';
const TEST_PASSWORD = '12345678';
const TEST_VIDEO_URL = 'https://www.youtube.com/watch?v=G50IAoZf35M';

test.describe('Transcription Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Login first
    await page.goto('/');
    await page.getByRole('button', { name: 'Увійти' }).click();
    await page.getByLabel('Електронна пошта').fill(TEST_EMAIL);
    await page.getByLabel('Пароль').fill(TEST_PASSWORD);
    await page.getByRole('button', { name: 'Увійти', exact: true }).click();

    // Wait for login to complete
    await expect(page.getByRole('button', { name: 'Вийти' })).toBeVisible();
  });

  test('shows credits after login', async ({ page }) => {
    // Check that credits are displayed
    await expect(page.getByText(/кредитів/)).toBeVisible();
  });

  test('shows options after entering valid URL', async ({ page }) => {
    const input = page.getByPlaceholder('Встав посилання на YouTube…');
    await input.fill(TEST_VIDEO_URL);

    // Options should appear
    await expect(page.getByText('МОВА РЕЗУЛЬТАТУ')).toBeVisible();
    await expect(page.getByText('ТИП РЕЗУЛЬТАТУ')).toBeVisible();
  });

  test('can transcribe a video and see result', async ({ page }) => {
    // Enter URL
    const input = page.getByPlaceholder('Встав посилання на YouTube…');
    await input.fill(TEST_VIDEO_URL);

    // Click transcribe
    await page.getByRole('button', { name: 'Транскрибувати' }).click();

    // Should see loading state
    await expect(page.getByText('Обробка…')).toBeVisible();

    // Wait for result (this may take a while due to API calls)
    await page.waitForSelector('text=Ваш результат', { timeout: 60000 });

    // Should see the result
    await expect(page.getByText('Ваш результат')).toBeVisible();

    // Result actions should be visible
    await expect(page.getByRole('button', { name: 'Копіювати' })).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Завантажити .txt' }),
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Почати знову' }),
    ).toBeVisible();
  });

  test('can reset after transcription', async ({ page }) => {
    // Enter URL and transcribe
    const input = page.getByPlaceholder('Встав посилання на YouTube…');
    await input.fill(TEST_VIDEO_URL);
    await page.getByRole('button', { name: 'Транскрибувати' }).click();

    // Wait for result
    await page.waitForSelector('text=Ваш результат', { timeout: 60000 });

    // Click reset
    await page.getByRole('button', { name: 'Почати знову' }).click();

    // Should go back to initial state
    await expect(
      page.getByPlaceholder('Встав посилання на YouTube…'),
    ).toBeVisible();
    await expect(page.getByText('Ваш результат')).not.toBeVisible();
  });

  test('credits decrease after transcription', async ({ page }) => {
    // Get initial credits text
    const creditsText = await page.getByText(/кредитів/).textContent();
    const initialCredits = parseInt(creditsText?.match(/\d+/)?.[0] || '0', 10);

    // Enter URL and transcribe
    const input = page.getByPlaceholder('Встав посилання на YouTube…');
    await input.fill(TEST_VIDEO_URL);
    await page.getByRole('button', { name: 'Транскрибувати' }).click();

    // Wait for result
    await page.waitForSelector('text=Ваш результат', { timeout: 60000 });

    // Check that credits decreased
    const newCreditsText = await page.getByText(/кредитів/).textContent();
    const newCredits = parseInt(newCreditsText?.match(/\d+/)?.[0] || '0', 10);

    expect(newCredits).toBe(initialCredits - 1);
  });
});
