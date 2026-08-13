import type { Page } from '@playwright/test';
import type { AddUserModal } from '../../pages/components/add-user.modal';

type UserCreateBody = {
  data?: { id?: string };
  id?: string;
};

/** Click Create User and return the new user UUID from POST /api/users. */
export async function clickCreateUserAndTrack(
  page: Page,
  modal: AddUserModal
): Promise<string> {
  const responsePromise = page.waitForResponse(
    (res) =>
      res.url().includes('/api/users') &&
      res.request().method() === 'POST' &&
      res.ok()
  );
  await modal.clickCreate();
  const res = await responsePromise;
  const json = (await res.json()) as UserCreateBody;
  const id = json.data?.id ?? json.id;
  if (!id) {
    throw new Error('POST /api/users succeeded but response had no id');
  }
  return id;
}

/** Delete a user created by this test via the API. */
export async function deleteUser(page: Page, userId: string): Promise<void> {
  const token = process.env.DIDAXIS_API_TOKEN;
  if (!token) {
    throw new Error('DIDAXIS_API_TOKEN is required to clean up test users');
  }
  const res = await page.request.delete(`/api/users/${userId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok() && res.status() !== 404) {
    throw new Error(
      `DELETE /api/users/${userId} failed: HTTP ${res.status()} ${await res.text()}`
    );
  }
}
