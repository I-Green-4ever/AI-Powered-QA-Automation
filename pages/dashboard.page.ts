import type { Locator, Page } from '@playwright/test';

export class DashboardPage {
  readonly main: Locator;
  readonly heading: Locator;
  readonly welcome: Locator;
  readonly connectedStatus: Locator;
  readonly programsBlock: Locator;
  readonly calendarBlock: Locator;
  readonly validationBlock: Locator;
  readonly aiAssistBlock: Locator;
  readonly programsCard: Locator;
  readonly calendarCard: Locator;
  readonly validationCard: Locator;
  readonly aiAssistCard: Locator;
  readonly quickStart: Locator;

  constructor(readonly page: Page) {
    this.main = page.getByRole('main');
    this.heading = page.getByRole('heading', { name: 'Dashboard' });
    this.welcome = this.main.getByText('Welcome to Didaxis Studio');
    this.connectedStatus = this.main.getByText('CONNECTED');
    this.programsBlock = this.main.getByText('Programs', { exact: true });
    this.calendarBlock = this.main.getByText('Calendar', { exact: true });
    this.validationBlock = this.main.getByText('Validation', { exact: true });
    this.aiAssistBlock = this.main.getByText('AI Assist', { exact: true });
    this.programsCard = this.main.getByText('Manage academic programs');
    this.calendarCard = this.main.getByText('Schedule & drag-drop');
    this.validationCard = this.main.getByText('Check for conflicts');
    this.aiAssistCard = this.main.getByText('AI-powered editing');
    this.quickStart = this.main.getByText('Quick Start');
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
  }

  async openPrograms(): Promise<void> {
    await this.programsCard.click();
  }

  async openCalendar(): Promise<void> {
    await this.calendarCard.click();
  }

  async openValidation(): Promise<void> {
    await this.validationCard.click();
  }

  async openAiAssist(): Promise<void> {
    await this.aiAssistCard.click();
  }
}
