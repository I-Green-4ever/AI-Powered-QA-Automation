import type { Locator, Page } from '@playwright/test';

export class ValidationPage {
  readonly heading: Locator;

  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Validation' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/validation');
  }
}
