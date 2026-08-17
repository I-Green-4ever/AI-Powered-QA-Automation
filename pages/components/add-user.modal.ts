import type { Locator, Page } from '@playwright/test';

export class AddUserModal {
  readonly dialog: Locator;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly roleInput: Locator;
  readonly createButton: Locator;

  constructor(readonly page: Page) {
    this.dialog = page.getByRole('dialog', { name: 'Add User' });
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

  async selectRole(role: string): Promise<void> {
    await this.roleInput.click();
    await this.page.getByRole('option', { name: role, exact: true }).click();
  }

  async clickCreate(): Promise<void> {
    await this.createButton.click();
  }

  roleOption(role: string): Locator {
    return this.page.getByRole('option', { name: role, exact: true });
  }
}
