import type { Locator, Page } from '@playwright/test';

export class AddUserModal {
  readonly dialog: Locator;
  readonly heading: Locator;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly roleInput: Locator;
  readonly createButton: Locator;

  constructor(readonly page: Page) {
    this.dialog = page.getByRole('dialog', { name: 'Add User' });
    this.heading = this.dialog.getByRole('heading', { name: 'Add User' });
    this.nameInput = this.dialog.getByLabel('Name');
    this.emailInput = this.dialog.getByLabel('Email');
    this.passwordInput = this.dialog.getByLabel('Password');
    this.roleInput = this.dialog.getByLabel('Role');
    this.createButton = this.dialog.getByRole('button', { name: 'Create User' });
  }

  async fillName(name: string): Promise<void> {
    await this.nameInput.fill(name);
  }

  async fillEmail(email: string): Promise<void> {
    await this.emailInput.fill(email);
  }

  async fillPassword(password: string): Promise<void> {
    await this.passwordInput.fill(password);
  }

  async clickCreate(): Promise<void> {
    await this.createButton.click();
  }
}
