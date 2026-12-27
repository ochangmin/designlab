/**
 * The sweep, driven through the real screen.
 *
 * These are here because unit tests could not have caught the bug they guard.
 * The sweep's ports were sound and its tests passed; what was wrong was which
 * list of documents the browser handed it, and that only shows when a real
 * page talks to real storage. The first run of this feature offered to delete
 * three images, two of which two designs were showing.
 */

import { expect, test, type Page } from '@playwright/test';

import {
  backdateImages,
  corruptDesign,
  fileImage,
  forgetTheIndex,
  removeDesign,
  saveDesign,
  storedImageKeys,
} from './seed.js';

/** The 저장 공간 panel on the home screen. */
const storage = (page: Page) =>
  page.locator('.dashboard__section').filter({ has: page.getByRole('heading', { name: '저장 공간' }) });

/**
 * Asks the panel to take stock, and waits until it has an answer — which may
 * be a refusal, so this waits for the question to be gone rather than for any
 * particular reply.
 */
const takeStock = async (page: Page): Promise<void> => {
  await storage(page).getByRole('button', { name: '확인하기' }).click();
  await expect(storage(page).getByRole('button', { name: '확인하기' })).toHaveCount(0);
};

const deleteButton = (page: Page) => storage(page).getByRole('button', { name: /개 지우기$/ });

test('인덱스가 사라져도 디자인이 쓰는 이미지는 지우지 않는다', async ({ page }) => {
  await page.goto('/');

  const inBoth = await fileImage(page, '#6d5efc');
  const onlyInB = await fileImage(page, '#f472b6');
  const loose = await fileImage(page, '#facc15');
  await saveDesign(page, '디자인 A', [inBoth]);
  await saveDesign(page, '디자인 B', [inBoth, onlyInB]);
  await backdateImages(page, 2);

  // The condition that produced the bug: the documents are all there, but the
  // list the dashboard reads from is not.
  await forgetTheIndex(page);
  await page.reload();

  await takeStock(page);
  await expect(deleteButton(page)).toHaveText('1개 지우기');
  await deleteButton(page).click();
  await expect(storage(page).locator('.storage__line')).toContainText('이미지 1개를 지워');

  const left = await storedImageKeys(page);
  expect(left).toEqual([inBoth, onlyInB].sort());
  expect(left).not.toContain(loose);
});

test('한 디자인을 지워도 다른 디자인이 쓰는 사진은 남는다', async ({ page }) => {
  await page.goto('/');

  const shared = await fileImage(page, '#6d5efc');
  const onlyInB = await fileImage(page, '#f472b6');
  await saveDesign(page, '디자인 A', [shared]);
  const b = await saveDesign(page, '디자인 B', [shared, onlyInB]);
  await backdateImages(page, 2);

  await removeDesign(page, b);
  await page.reload();

  await takeStock(page);
  await expect(deleteButton(page)).toHaveText('1개 지우기');
  await deleteButton(page).click();
  await expect(storage(page).locator('.storage__line')).toContainText('이미지 1개를 지워');

  // The whole reason this is a sweep and not a reference count: one object
  // stands behind the same photograph in both designs.
  expect(await storedImageKeys(page)).toEqual([shared]);
});

test('방금 올린 이미지는 아무 디자인도 쓰지 않아도 그대로 둔다', async ({ page }) => {
  await page.goto('/');

  const justNow = await fileImage(page, '#22d3ee');
  await page.reload();

  await takeStock(page);
  await expect(storage(page).locator('.storage__line')).toContainText('최근에 올린 이미지는 아직 건드리지 않습니다');
  await expect(deleteButton(page)).toHaveCount(0);
  expect(await storedImageKeys(page)).toEqual([justNow]);
});

test('문서 하나를 읽을 수 없으면 아무것도 지우지 않는다', async ({ page }) => {
  await page.goto('/');

  const loose = await fileImage(page, '#f97316');
  await saveDesign(page, '멀쩡한 디자인', []);
  await corruptDesign(page, 'dsn_half_written');
  await backdateImages(page, 2);
  await page.reload();

  await takeStock(page);

  // A document that will not parse could be the one holding this picture.
  await expect(storage(page).locator('.banner--error')).toBeVisible();
  await expect(deleteButton(page)).toHaveCount(0);
  expect(await storedImageKeys(page)).toEqual([loose]);
});
