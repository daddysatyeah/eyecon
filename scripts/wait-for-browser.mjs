import { setTimeout as delay } from 'node:timers/promises';

export async function waitForBrowser(page, predicate, argument, description) {
  const deadline = performance.now() + 15_000;
  while (performance.now() < deadline) {
    if (await page.evaluate(predicate, argument)) return;
    await delay(120);
  }
  throw new Error(`Browser check timed out: ${description}`);
}
