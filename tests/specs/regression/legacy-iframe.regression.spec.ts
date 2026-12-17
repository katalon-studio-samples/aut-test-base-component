import { expect, test } from '@playwright/test';

test('legacy sibling iframes retain their initial documents and report actions @regression', async ({ page }) => {
  await page.goto('/traffic-agent-iframe-fixture', { waitUntil: 'domcontentloaded' });
  const log = page.getByTestId('debug-log-panel');
  for (const id of ['legacy-frame-1', 'legacy-frame-2']) {
    const frame = page.getByTestId(id);
    await expect(frame).toHaveAttribute('src', 'javascript:false;');
    expect(await frame.evaluate((el: HTMLIFrameElement) => el.contentDocument?.URL)).toBe('about:blank');
    await frame.contentFrame().getByRole('textbox').fill(id);
    await expect(log).toContainText(`input from ${id} depth 1`);
  }

  await page.getByRole('button', { name: 'Remove second legacy iframe' }).click();
  await expect(page.getByTestId('legacy-frame-2')).toHaveCount(0);
  await page.getByTestId('clear-debug-log').click();
  await page.getByTestId('parent-button').click();
  await expect(log).toContainText('click from parent-page depth 0');
  const first = page.getByTestId('legacy-frame-1').contentFrame();
  await expect(first.getByRole('textbox')).toHaveValue('legacy-frame-1');
  await first.getByRole('button').click();
  await expect(log).toContainText('click from legacy-frame-1 depth 1');
  await page.getByRole('button', { name: 'Restore second legacy iframe' }).click();
  await page.getByTestId('legacy-frame-2').contentFrame().getByRole('button').click();
  await expect(log).toContainText('click from legacy-frame-2 depth 1');
});
