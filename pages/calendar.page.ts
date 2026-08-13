import type { Locator, Page } from '@playwright/test';

export class CalendarPage {
  readonly heading: Locator;

  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Calendar' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/calendar');
  }
}
