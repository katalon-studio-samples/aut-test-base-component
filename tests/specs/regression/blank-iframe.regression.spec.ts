import { expect, test } from '@playwright/test';

test('blank iframe variants report notes and priority without replacing the document @regression', async ({ page }) => {
  await page.goto('/traffic-agent-iframe-fixture', { waitUntil: 'domcontentloaded' });
  const log = page.getByTestId('debug-log-panel');
  for (const [id, src, url] of [
    ['blank-void-frame', 'javascript:void(0)', 'about:blank'],
    ['blank-fragment-frame', 'about:blank#modal', 'about:blank#modal'],
  ]) {
    await page.getByRole('button', { name: 'Open ' + src }).click();
    const frame = page.getByTestId(id);
    await expect(frame).toHaveAttribute('src', src);
    const content = frame.contentFrame();
    await content.getByLabel('Notes').fill('Test notes');
    await content.getByLabel('Priority').selectOption('High');
    await content.getByRole('button', { name: 'Save notes' }).click();
    await expect(content.getByRole('status')).toHaveText('Saved');
    expect(await frame.evaluate((el: HTMLIFrameElement) => el.contentDocument?.URL)).toBe(url);
    await expect(log).toContainText(`input from ${id} depth 1`);
    await expect(log).toContainText(`change from ${id} depth 1`);
    await expect(log).toContainText(`select#${id}-priority`);
    await expect(log).toContainText(`click from ${id} depth 1`);
  }
  await expect(page.getByTestId('blank-void-frame')).toHaveCount(0);
  await page.getByRole('button', { name: 'Close about:blank#modal' }).click();
  await expect(page.getByTestId('blank-fragment-frame')).toHaveCount(0);
});
