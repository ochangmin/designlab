/**
 * The read-only share viewer, which strangers reach without an account.
 *
 * Nothing here needs a server: what is worth pinning down is that the viewer
 * is honest when there is none, and that a share id cannot carry someone
 * somewhere it should not.
 */

import { expect, test } from '@playwright/test';

test('계정 서버가 없으면 공유 링크는 그렇다고 말한다', async ({ page }) => {
  await page.goto('/?share=dsn_somebody_elses');

  await expect(page.getByRole('heading', { name: '지금은 열 수 없습니다' })).toBeVisible();
  await expect(page.getByText('이 빌드에는 계정 서버가 연결되어 있지 않습니다')).toBeVisible();

  // A viewer, not the editor: no canvas, no rail, nothing to edit with.
  await expect(page.locator('.shared')).toBeVisible();
  await expect(page.locator('.editor')).toHaveCount(0);
});

test('공유 화면은 보기 전용이라고 써 둔다', async ({ page }) => {
  await page.goto('/?share=dsn_somebody_elses');

  await expect(page.locator('.shared__badge')).toHaveText('보기 전용');
});

test('id 자리에 경로를 넣어도 공유 화면으로 들어가지 않는다', async ({ page }) => {
  await page.goto(`/?share=${encodeURIComponent('../../etc/passwd')}`);

  await expect(page.locator('.shared')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: '저장 공간' })).toBeVisible();
});
