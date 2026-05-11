import { test, expect } from '@playwright/test';

test.describe('Unauthorized Access', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('shows auth error when unauthenticated user tries to transcribe', async ({
    page,
  }) => {
    // Enter a valid YouTube URL
    const input = page.getByPlaceholder('Встав посилання на YouTube…');
    await input.fill('https://www.youtube.com/watch?v=G50IAoZf35M');

    // Click the submit button
    await page.getByRole('button', { name: 'Транскрибувати' }).click();

    // Should see the unauthorized error message
    await expect(
      page.getByText(
        'Цей функціонал доступний лише авторизованим користувачам',
      ),
    ).toBeVisible();
  });

  test('shows auth error when trying to transcribe with invalid URL', async ({
    page,
  }) => {
    // Enter an invalid URL
    const input = page.getByPlaceholder('Встав посилання на YouTube…');
    await input.fill('not-a-url');

    // Should show URL validation error
    await expect(
      page.getByText('Будь ласка, введіть правильне посилання на YouTube'),
    ).toBeVisible();
  });
});
