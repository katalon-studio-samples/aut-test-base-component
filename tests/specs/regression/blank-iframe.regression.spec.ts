import { expect, test } from '@playwright/test';

test('blank iframe variants report notes and priority without replacing the document @regression', async ({ page }) => {
  await page.goto('/traffic-agent-iframe-fixture', { waitUntil: 'domcontentloaded' });
  const log = page.getByTestId('debug-log-panel');
  for (const [id, src, url] of [
    ['blank-void-frame', 'javascript:void(0)', 'about:blank'],
    ['blank-fragment-frame', 'about:blank#modal', 'about:blank#modal'],
  ]) {
    await page.getByRole('button', { name: 'Open ' + src }).click();
    await page.getByTestId('clear-debug-log').click();
    const frame = page.getByTestId(id);
    await expect(frame).toHaveAttribute('src', src);
    // WebKit does not expose the initial javascript: document to frame locators.
    const focus = (selector: string) => frame.evaluate((el: HTMLIFrameElement, target) => {
      el.contentDocument?.querySelector<HTMLElement>(target)?.focus();
    }, selector);
    await expect.poll(() => frame.evaluate((el: HTMLIFrameElement) => el.contentDocument?.URL)).toBe(url);
    await focus('input');
    await page.keyboard.type('Test notes');
    await focus('select');
    await page.keyboard.press('h');
    await focus('button');
    await page.keyboard.press('Enter');
    await expect.poll(() => frame.evaluate((el: HTMLIFrameElement) =>
      el.contentDocument?.querySelector('output')?.value)).toBe('Saved');
    await expect(log).toContainText(`input from ${id} depth 1`);
    await expect(log).toContainText(`change from ${id} depth 1`);
    await expect(log).toContainText('value: High');
    await expect(log).toContainText(`click from ${id} depth 1`);
  }
  await expect(page.getByTestId('blank-void-frame')).toHaveCount(0);
  await page.getByRole('button', { name: 'Close about:blank#modal' }).click();
  await expect(page.getByTestId('blank-fragment-frame')).toHaveCount(0);
});
