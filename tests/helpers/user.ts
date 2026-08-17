import type { APIRequestContext, Page } from '@playwright/test';
import type { AddUserModal } from '../../pages/components/add-user.modal';

const BROWSER_UA =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

/** Wait for POST /api/users and return the created user UUID. */
export async function waitForUserCreate(page: Page): Promise<string> {
  const response = await page.waitForResponse((res) => {
    const path = new URL(res.url()).pathname;
    return (
      res.request().method() === 'POST' &&
      /\/api\/users\/?$/.test(path) &&
      res.ok()
    );
  });
  const body = (await response.json()) as { data: { id: string } };
  return body.data.id;
}

/** Deactivate a user created by this spec (API has no DELETE /api/users/:id). */
export async function deactivateUser(
  request: APIRequestContext,
  userId: string
): Promise<void> {
  const token = process.env.DIDAXIS_API_TOKEN;
  if (!token) {
    throw new Error('Missing env var "DIDAXIS_API_TOKEN".');
  }
  const res = await request.patch(`/api/users/${userId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      'User-Agent': BROWSER_UA,
    },
    data: { is_active: false },
  });
  if (!res.ok()) {
    throw new Error(
      `Failed to deactivate user ${userId}: ${res.status()} ${await res.text()}`
    );
  }
}

export async function clickCreateUserAndTrack(
  page: Page,
  modal: AddUserModal
): Promise<string> {
  const idPromise = waitForUserCreate(page);
  await modal.clickCreate();
  return idPromise;
}
