import { test, expect } from '@playwright/test';

const TEST_EMAIL = 'test@gmail.com';
const TEST_PASSWORD = '12345678';

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('shows login and register buttons when not authenticated', async ({
    page,
  }) => {
    // Check that the header shows auth buttons
    const loginBtn = page.getByRole('button', { name: 'Увійти' });
    const registerBtn = page.getByRole('button', { name: 'Реєстрація' });

    await expect(loginBtn).toBeVisible();
    await expect(registerBtn).toBeVisible();
  });

  test('opens login modal when clicking "Увійти"', async ({ page }) => {
    await page.getByRole('button', { name: 'Увійти' }).click();

    // Modal should appear with login form
    await expect(page.getByRole('heading', { name: 'Увійти' })).toBeVisible();
    await expect(page.getByLabel('Електронна пошта')).toBeVisible();
    await expect(page.getByLabel('Пароль')).toBeVisible();
  });

  test('opens register modal when clicking "Реєстрація"', async ({ page }) => {
    await page.getByRole('button', { name: 'Реєстрація' }).click();

    // Modal should appear with register form
    await expect(
      page.getByRole('heading', { name: 'Реєстрація' }),
    ).toBeVisible();
    await expect(page.getByLabel('Електронна пошта')).toBeVisible();
    await expect(page.getByLabel('Пароль')).toBeVisible();
  });

  test('shows validation errors on empty submit', async ({ page }) => {
    await page.getByRole('button', { name: 'Увійти' }).click();
    await page.getByRole('button', { name: 'Увійти', exact: true }).click();

    // Validation errors should appear
    await expect(
      page.getByText('Електронна пошта не може бути порожньою'),
    ).toBeVisible();
    await expect(page.getByText('Пароль не може бути порожнім')).toBeVisible();
  });

  test('shows validation error for invalid email', async ({ page }) => {
    await page.getByRole('button', { name: 'Увійти' }).click();

    // Fill invalid email
    await page.getByLabel('Електронна пошта').fill('invalid-email');
    await page.getByLabel('Пароль').fill('12345678');
    await page.getByRole('button', { name: 'Увійти', exact: true }).click();

    await expect(
      page.getByText('Будь ласка, введіть правильну електронну пошту'),
    ).toBeVisible();
  });

  test('shows validation error for short password', async ({ page }) => {
    await page.getByRole('button', { name: 'Реєстрація' }).click();

    await page.getByLabel('Електронна пошта').fill('test@example.com');
    await page.getByLabel('Пароль').fill('123');
    await page.getByRole('button', { name: 'Реєстрація', exact: true }).click();

    await expect(
      page.getByText('Пароль має містити щонайменше 6 символів'),
    ).toBeVisible();
  });

  test('can login with test user', async ({ page }) => {
    await page.getByRole('button', { name: 'Увійти' }).click();

    await page.getByLabel('Електронна пошта').fill(TEST_EMAIL);
    await page.getByLabel('Пароль').fill(TEST_PASSWORD);
    await page.getByRole('button', { name: 'Увійти', exact: true }).click();

    // After login, modal should close and credits should appear
    await expect(page.getByText(/кредитів/)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Вийти' })).toBeVisible();
  });

  test('can logout', async ({ page }) => {
    // Login first
    await page.getByRole('button', { name: 'Увійти' }).click();
    await page.getByLabel('Електронна пошта').fill(TEST_EMAIL);
    await page.getByLabel('Пароль').fill(TEST_PASSWORD);
    await page.getByRole('button', { name: 'Увійти', exact: true }).click();

    // Wait for login to complete
    await expect(page.getByRole('button', { name: 'Вийти' })).toBeVisible();

    // Logout
    await page.getByRole('button', { name: 'Вийти' }).click();

    // Auth buttons should reappear
    await expect(page.getByRole('button', { name: 'Увійти' })).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Реєстрація' }),
    ).toBeVisible();
  });
});
