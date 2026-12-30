import { expect, test } from '@playwright/test';
import {
  expectCrmAfterLogin,
  expectLoginAfterLogout,
  expectLoginSurface,
} from '../e2e/login';

function requireSecret(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Production smoke requires ${name}. Missing credentials is FAIL, not SKIPPED.`,
    );
  }
  return value;
}

test('daily ADMIN client create and delete smoke', async ({ page }) => {
  const email = requireSecret('E2E_ADMIN_EMAIL');
  const password = requireSecret('E2E_ADMIN_PASSWORD');
  const suffix = `${Date.now()}${Math.floor(Math.random() * 1_000_000)}`.slice(
    -11,
  );
  const client = {
    firstName: 'Daily',
    lastName: `Smoke${suffix}`,
    email: `daily-smoke-${suffix}@example.com`,
    phone: '+385 91 123 4567',
    oib: suffix,
  };

  await page.goto('/');
  const shell = page.getByTestId('crm-shell');
  const loginForm = page.getByTestId('login-form');
  await expect(shell.or(loginForm)).toBeVisible();
  if (await shell.isVisible()) {
    await page.getByTestId('logout').click();
    await expectLoginAfterLogout(page);
  } else {
    await expectLoginSurface(page);
  }

  await page.getByTestId('login-email').fill(email);
  await page.getByTestId('login-password').fill(password);
  await page.getByTestId('login-submit').click();
  await expectCrmAfterLogin(page);
  await expect(page.getByTestId('user-role')).toHaveText('ADMIN');

  await page.getByTestId('nav-clients').click();
  await expect(page.getByTestId('client-list')).toBeVisible();
  await expect(page.getByTestId('client-loading')).toHaveCount(0);
  await expect(page.getByTestId('client-error')).toHaveCount(0);
  await page.getByTestId('client-create').click();
  await expect(page.getByTestId('client-form')).toBeVisible();

  await page.getByTestId('client-first-name').fill(client.firstName);
  await page.getByTestId('client-last-name').fill(client.lastName);
  await page.getByTestId('client-email').fill(client.email);
  await page.getByTestId('client-phone').fill(client.phone);
  await page.getByTestId('client-oib').fill(client.oib);
  await page.getByTestId('client-save').click();

  await expect(page.getByTestId('client-success')).toHaveText(
    'Client created.',
  );
  await expect(page.getByTestId('client-first-name')).toHaveValue(
    client.firstName,
  );
  await expect(page.getByTestId('client-last-name')).toHaveValue(
    client.lastName,
  );
  await expect(page.getByTestId('client-email')).toHaveValue(client.email);
  await expect(page.getByTestId('client-phone')).toHaveValue(client.phone);
  await expect(page.getByTestId('client-oib')).toHaveValue(client.oib);

  await page.getByTestId('client-delete').click();
  await expect(page.getByTestId('delete-dialog')).toBeVisible();
  await page.getByTestId('delete-confirm').click();
  await expect(page).toHaveURL(/\/app\/clients(?:\?.*)?$/);
  await expect(page.getByTestId('client-success')).toHaveText(
    'Client deleted.',
  );
});
