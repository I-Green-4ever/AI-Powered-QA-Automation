import type { Locator, Page } from '@playwright/test';

export class DashboardPage {
  readonly heading: Locator;
  readonly welcome: Locator;
  readonly programsCard: Locator;
  readonly programsCardHint: Locator;
  readonly calendarCard: Locator;
  readonly calendarCardHint: Locator;
  readonly validationCard: Locator;
  readonly validationCardHint: Locator;
  readonly aiAssistCard: Locator;
  readonly aiAssistCardHint: Locator;

  constructor(readonly page: Page) {
    const main = page.getByRole('main');
    this.heading = page.getByRole('heading', { name: 'Dashboard' });
    this.welcome = page.getByText('Welcome to Didaxis Studio');
    // Card titles live in main; the sidebar repeats Programs/Calendar/Validation as <p>s.
    this.programsCard = main.getByRole('paragraph').filter({ hasText: /^Programs$/ });
    this.programsCardHint = page.getByText('Manage academic programs');
    this.calendarCard = main.getByRole('paragraph').filter({ hasText: /^Calendar$/ });
    this.calendarCardHint = page.getByText('Schedule & drag-drop');
    this.validationCard = main.getByRole('paragraph').filter({ hasText: /^Validation$/ });
    this.validationCardHint = page.getByText('Check for conflicts');
    this.aiAssistCard = main.getByRole('paragraph').filter({ hasText: /^AI Assist$/ });
    this.aiAssistCardHint = page.getByText('AI-powered editing');
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
  }

  async clickProgramsCard(): Promise<void> {
    await this.programsCardHint.click();
  }

  async clickCalendarCard(): Promise<void> {
    await this.calendarCardHint.click();
  }

  async clickValidationCard(): Promise<void> {
    await this.validationCardHint.click();
  }

  async clickAiAssistCard(): Promise<void> {
    await this.aiAssistCardHint.click();
  }
}
