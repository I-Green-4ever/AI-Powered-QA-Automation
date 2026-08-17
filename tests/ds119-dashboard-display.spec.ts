import { test, expect } from '../fixtures/cleanup.fixture';
import { AppShell } from '../pages/app-shell.page';
import { DashboardPage } from '../pages/dashboard.page';
import { ProgramsPage } from '../pages/programs.page';
import { CalendarPage } from '../pages/calendar.page';
import { ValidationPage } from '../pages/validation.page';
import { AiAssistPage } from '../pages/ai-assist.page';
import { LoginPage } from '../pages/login.page';

test.describe('DS-119 Dashboard display (Didaxis Studio)', () => {
  // ---------------------------------------------------------------------------
  // Positive flows
  // ---------------------------------------------------------------------------

  test('TC-001 - Dashboard shows Programs, Calendar, Validation, and AI Assist blocks', async ({
    page,
  }) => {
    const dashboard = new DashboardPage(page);
    await dashboard.goto();

    await expect(dashboard.heading).toBeVisible();
    await expect(dashboard.programsBlock).toBeVisible();
    await expect(dashboard.programsCard).toBeVisible();
    await expect(dashboard.calendarCard).toBeVisible();
    await expect(dashboard.validationCard).toBeVisible();
    await expect(dashboard.aiAssistCard).toBeVisible();
  });

  test('TC-002 - Programs card navigates to the Programs page', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    const programs = new ProgramsPage(page);
    await dashboard.goto();

    await dashboard.openPrograms();

    await expect(page).toHaveURL(/\/programs\/?$/);
    await expect(programs.heading).toBeVisible();
  });

  test('TC-003 - Calendar card navigates to the Calendar page', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    const calendar = new CalendarPage(page);
    await dashboard.goto();

    await dashboard.openCalendar();

    await expect(page).toHaveURL(/\/calendar\/?$/);
    await expect(calendar.heading).toBeVisible();
  });

  test('TC-004 - Validation card navigates to the Validation page', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    const validation = new ValidationPage(page);
    await dashboard.goto();

    await dashboard.openValidation();

    await expect(page).toHaveURL(/\/validation\/?$/);
    await expect(validation.heading).toBeVisible();
  });

  test('TC-005 - AI Assist card navigates to the AI Assist page', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    const aiAssist = new AiAssistPage(page);
    await dashboard.goto();

    await dashboard.openAiAssist();

    await expect(page).toHaveURL(/\/cli\/?$/);
    await expect(aiAssist.heading).toBeVisible();
  });

  // ---------------------------------------------------------------------------
  // Negative
  // ---------------------------------------------------------------------------

  test('TC-006 - Unauthenticated access to Dashboard redirects to login', async ({
    page,
    context,
  }) => {
    const dashboard = new DashboardPage(page);
    const login = new LoginPage(page);

    await context.clearCookies();
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });

    await dashboard.goto();

    await expect(login.signInButton).toBeVisible();
    await expect(dashboard.heading).toHaveCount(0);
  });

  // ---------------------------------------------------------------------------
  // Edge cases
  // ---------------------------------------------------------------------------

  test('TC-007 - Sidebar Dashboard control returns to the Dashboard from Programs', async ({
    page,
  }) => {
    const dashboard = new DashboardPage(page);
    const programs = new ProgramsPage(page);
    const shell = new AppShell(page);

    await programs.goto();
    await expect(programs.heading).toBeVisible();

    await shell.goToDashboard();

    await expect(dashboard.heading).toBeVisible();
    await expect(dashboard.programsBlock).toBeVisible();
    await expect(dashboard.programsCard).toBeVisible();
    await expect(dashboard.calendarCard).toBeVisible();
    await expect(dashboard.validationCard).toBeVisible();
    await expect(dashboard.aiAssistCard).toBeVisible();
  });

  test('TC-008 - Welcome copy and CONNECTED status are visible', async ({ page }) => {
    const dashboard = new DashboardPage(page);
    await dashboard.goto();

    await expect(dashboard.welcome).toBeVisible();
    await expect(dashboard.connectedStatus).toBeVisible();
    await expect(dashboard.quickStart).toBeVisible();
  });
});
