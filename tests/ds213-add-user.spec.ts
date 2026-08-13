import { test, expect } from '../fixtures/cleanup.fixture';
import {
  clickCreateUserAndTrack,
  deleteUser,
} from './helpers/user';
import { SettingsPage } from '../pages/settings.page';
import { format } from 'date-fns';

function uniqueSuffix(): string {
  const now = new Date();
  const hh = now.getHours().toString().padStart(2, '0');
  const mm = now.getMinutes().toString().padStart(2, '0');
  const ss = now.getSeconds().toString().padStart(2, '0');
  return `${format(now, 'dd/MMM/yyyy')} [${hh}:${mm}:${ss}]`;
}

function uniqueStamp(): string {
  return `${Date.now()}`;
}

test.describe('DS-213 Add user in Settings', () => {
  // ---------------------------------------------------------------------------
  // Positive flows
  // ---------------------------------------------------------------------------

  test('TC-001 - Settings shows Users section and Add User', async ({ page }) => {
    const settings = new SettingsPage(page);
    await settings.goto();

    await expect(settings.heading).toBeVisible();
    await expect(settings.usersHeading).toBeVisible();
    await expect(settings.addUserButton).toBeVisible();
  });

  test('TC-002 - Add User opens a form with required fields and Create disabled', async ({
    page,
  }) => {
    const settings = new SettingsPage(page);
    await settings.goto();
    const modal = await settings.openAddUser();

    await expect(modal.dialog).toBeVisible();
    await expect(modal.nameInput).toBeVisible();
    await expect(modal.emailInput).toBeVisible();
    await expect(modal.passwordInput).toBeVisible();
    await expect(modal.roleInput).toBeVisible();
    await expect(modal.createButton).toBeDisabled();
  });

  test('TC-003 - Creating a user with valid details adds a Users row', async ({
    page,
  }) => {
    const stamp = uniqueStamp();
    const name = `QA Add User ${uniqueSuffix()}`;
    const email = `qa-ds213-${stamp}@college.edu`;
    const password = `Qa-${stamp}!aA`;

    const settings = new SettingsPage(page);
    await settings.goto();
    const modal = await settings.openAddUser();
    await modal.fillName(name);
    await modal.fillEmail(email);
    await modal.fillPassword(password);

    await expect(modal.createButton).toBeEnabled();
    const userId = await clickCreateUserAndTrack(page, modal);

    try {
      await expect(modal.dialog).toBeHidden();
      const row = settings.userRow(email);
      await expect(row).toBeVisible();
      await expect(row).toContainText('EDITOR');
    } finally {
      await deleteUser(page, userId);
    }
  });

  // ---------------------------------------------------------------------------
  // Negative flows
  // ---------------------------------------------------------------------------

  test('TC-004 - Empty required fields keep Create User disabled', async ({
    page,
  }) => {
    const settings = new SettingsPage(page);
    await settings.goto();
    const modal = await settings.openAddUser();

    await expect(modal.createButton).toBeDisabled();
    await modal.nameInput.focus();
    await page.keyboard.press('Enter');

    await expect(modal.dialog).toBeVisible();
    await expect(modal.createButton).toBeDisabled();
  });

  test('TC-005 - Invalid email does not add a Users row', async ({ page }) => {
    const settings = new SettingsPage(page);
    await settings.goto();
    const modal = await settings.openAddUser();
    await modal.fillName(`QA Invalid Email ${uniqueSuffix()}`);
    await modal.fillEmail('not-an-email');
    await modal.fillPassword(`Qa-${uniqueStamp()}!aA`);

    if (await modal.createButton.isEnabled()) {
      await modal.clickCreate();
    }

    await expect(modal.dialog).toBeVisible();
    await expect(settings.userRow('not-an-email')).toHaveCount(0);
  });

  test('TC-006 - Duplicate email is rejected', async ({ page }) => {
    const stamp = uniqueStamp();
    const email = `qa-ds213-dup-${stamp}@college.edu`;
    const password = `Qa-${stamp}!aA`;
    const settings = new SettingsPage(page);
    await settings.goto();

    const first = await settings.openAddUser();
    await first.fillName(`QA Dup Seed ${stamp}`);
    await first.fillEmail(email);
    await first.fillPassword(password);
    const userId = await clickCreateUserAndTrack(page, first);
    await expect(first.dialog).toBeHidden();
    await expect(settings.userRow(email)).toHaveCount(1);

    try {
      const second = await settings.openAddUser();
      await second.fillName(`QA Dup Second ${stamp}`);
      await second.fillEmail(email);
      await second.fillPassword(password);
      await second.clickCreate();

      await expect(second.dialog).toBeVisible();
      await expect(settings.userRow(email)).toHaveCount(1);
    } finally {
      await deleteUser(page, userId);
    }
  });

  // ---------------------------------------------------------------------------
  // Edge cases
  // ---------------------------------------------------------------------------

  test('TC-007 - Escape closes Add User without creating a user', async ({
    page,
  }) => {
    const email = `qa-ds213-discard-${uniqueStamp()}@college.edu`;
    const settings = new SettingsPage(page);
    await settings.goto();
    const modal = await settings.openAddUser();
    await modal.fillName(`QA Discard ${uniqueSuffix()}`);
    await modal.fillEmail(email);
    await page.keyboard.press('Escape');

    await expect(modal.dialog).toBeHidden();
    await expect(settings.userRow(email)).toHaveCount(0);
  });
});
