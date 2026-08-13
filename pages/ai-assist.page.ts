import type { Locator, Page } from '@playwright/test';

export class AiAssistPage {
  readonly heading: Locator;

  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'AI Assist' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/cli');
  }
}
