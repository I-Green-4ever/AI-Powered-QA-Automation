import type { Locator, Page } from '@playwright/test';
import { AddUserModal } from './components/add-user.modal';

export class SettingsPage {
  readonly heading: Locator;
  readonly usersHeading: Locator;
  readonly addUserButton: Locator;
  readonly usersTable: Locator;
  readonly addUser: AddUserModal;

  constructor(readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Settings' });
    this.usersHeading = page.getByRole('heading', { name: 'Users' });
    this.addUserButton = page.getByRole('button', { name: 'Add User' });
    this.usersTable = page.getByRole('table').filter({
      has: page.getByRole('columnheader', { name: 'Email' }),
    });
    this.addUser = new AddUserModal(page);
  }

  async goto(): Promise<void> {
    await this.page.goto('/settings');
  }

  async openAddUser(): Promise<AddUserModal> {
    await this.addUserButton.click();
    return this.addUser;
  }

  userRow(email: string): Locator {
    return this.usersTable.getByRole('row', { name: email });
  }
}
