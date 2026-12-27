/**
 * That the home screen opens at all, with nothing thrown on the way.
 *
 * Small, but it is the test that fails first when a module boundary or an
 * import goes wrong, and it says so before the others start guessing.
 */

import { expect, test } from '@playwright/test';

test('홈 화면이 오류 없이 열린다', async ({ page }) => {
  const thrown: string[] = [];
  page.on('pageerror', (error) => thrown.push(error.message));

  await page.goto('/');

  await expect(page.getByRole('heading', { name: '새로 만들기' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '저장 공간' })).toBeVisible();
  expect(thrown).toEqual([]);
});
