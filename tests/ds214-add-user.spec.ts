import { test, expect } from '../fixtures/cleanup.fixture';
import { SettingsPage } from '../pages/settings.page';
import { AppShell } from '../pages/app-shell.page';
import {
  clickCreateUserAndTrack,
  deactivateUser,
} from './helpers/user';
import { format } from 'date-fns';

function uniqueSuffix(): string {
  const now = new Date();
  const hh = now.getHours().toString().padStart(2, '0');
  const mm = now.getMinutes().toString().padStart(2, '0');
  const ss = now.getSeconds().toString().padStart(2, '0');
  return `${format(now, 'dd/MMM/yyyy')} [${hh}:${mm}:${ss}]`;
}

test.describe('DS-214 Add user in Settings (Didaxis Studio)', () => {
  // ---------------------------------------------------------------------------
  // Positive flows
  // ---------------------------------------------------------------------------

  test('TC-001 - Settings page shows Users section and Add User', async ({ page }) => {
    const settings = new SettingsPage(page);
    await settings.goto();

    await expect(settings.heading).toBeVisible();
    await expect(settings.usersHeading).toBeVisible();
    await expect(settings.addUserButton).toBeVisible();
  });

  test('TC-002 - Add User opens a dialog with name, email, password, and role', async ({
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
    await expect(modal.createButton).toBeVisible();
  });

  test('TC-003 - Creating a user with valid details adds them to the Users table', async ({
    page,
    request,
  }) => {
    const suffix = Date.now();
    const name = `I.G. Settings User ${uniqueSuffix()}`;
    const email = `qa-ds214-${suffix}@college.edu`;
    const settings = new SettingsPage(page);
    await settings.goto();
    const modal = await settings.openAddUser();

    await modal.fillName(name);
    await modal.fillEmail(email);
    await modal.fillPassword('Password1!');
    await modal.selectRole('EDITOR');
    const userId = await clickCreateUserAndTrack(page, modal);

    await expect(modal.dialog).toBeHidden();
    const row = settings.userRow(name);
    await expect(row).toBeVisible();
    await expect(row).toContainText(email);
    await expect(row).toContainText('EDITOR');

    await deactivateUser(request, userId);
  });

  // ---------------------------------------------------------------------------
  // Negative
  // ---------------------------------------------------------------------------

  test('TC-004 - Create User stays disabled while required fields are empty', async ({
    page,
  }) => {
    const settings = new SettingsPage(page);
    await settings.goto();
    const modal = await settings.openAddUser();

    await expect(modal.dialog).toBeVisible();
    await expect(modal.createButton).toBeDisabled();
  });

  test('TC-005 - Closing the dialog without creating does not add a user', async ({
    page,
  }) => {
    const name = `I.G. Abandoned User ${uniqueSuffix()}`;
    const settings = new SettingsPage(page);
    await settings.goto();
    const modal = await settings.openAddUser();

    await modal.fillName(name);
    await page.keyboard.press('Escape');

    await expect(modal.dialog).toBeHidden();
    await expect(settings.userRow(name)).toHaveCount(0);
  });

  // ---------------------------------------------------------------------------
  // Edge cases
  // ---------------------------------------------------------------------------

  test('TC-006 - Role choices include ADMIN, EDITOR, and VIEWER', async ({ page }) => {
    const settings = new SettingsPage(page);
    await settings.goto();
    const modal = await settings.openAddUser();

    await modal.roleInput.click();
    await expect(modal.roleOption('ADMIN')).toBeVisible();
    await expect(modal.roleOption('EDITOR')).toBeVisible();
    await expect(modal.roleOption('VIEWER')).toBeVisible();
  });

  test('TC-007 - A name with punctuation is accepted', async ({ page, request }) => {
    const suffix = Date.now();
    const name = `María O'Connor-Smith (QA) ${suffix}`;
    const email = `qa-ds214-punct-${suffix}@college.edu`;
    const settings = new SettingsPage(page);
    await settings.goto();
    const modal = await settings.openAddUser();

    await modal.fillName(name);
    await modal.fillEmail(email);
    await modal.fillPassword('Password1!');
    const userId = await clickCreateUserAndTrack(page, modal);

    await expect(modal.dialog).toBeHidden();
    await expect(settings.userRow(name)).toBeVisible();

    await deactivateUser(request, userId);
  });

  test('TC-008 - Settings is reachable from the sidebar', async ({ page }) => {
    const settings = new SettingsPage(page);
    const shell = new AppShell(page);
    await page.goto('/');
    await shell.goToSettings();

    await expect(page).toHaveURL(/\/settings\/?$/);
    await expect(settings.heading).toBeVisible();
    await expect(settings.addUserButton).toBeVisible();
  });
});
