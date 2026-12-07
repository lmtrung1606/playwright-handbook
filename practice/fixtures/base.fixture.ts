import { test as base, expect, type APIRequestContext } from '@playwright/test';
import { SandboxPage } from '../pages/sandbox.page.js';

type SeedTask = { title: string; done?: boolean };

type AutoBaseFixtures = {
  seed: { items: SeedTask[] };
  sandboxPage: SandboxPage;
  apiClient: APIRequestContext;
};

/**
 * Mẫu Custom Fixtures 3 tầng bám sát AutoBase Handbook:
 * 1. seed: Bơm dữ liệu trước khi trang chạy qua addInitScript
 * 2. sandboxPage: Khởi tạo sẵn POM và mở trang '/'
 * 3. apiClient: Tạo APIRequestContext riêng và tự động dispose() sau khi test kết thúc
 */
export const test = base.extend<AutoBaseFixtures>({
  seed: [{ items: [{ title: 'Fixture task', done: false }] }, { option: true }],

  sandboxPage: async ({ page, seed }, use) => {
    await page.addInitScript((items) => {
      window.localStorage.setItem('autobase_tasks', JSON.stringify(items));
    }, seed.items);

    const sandbox = new SandboxPage(page);
    await sandbox.goto();
    await use(sandbox);
  },

  apiClient: async ({ playwright, baseURL }, use) => {
    const ctx = await playwright.request.newContext({
      baseURL: baseURL ?? 'http://127.0.0.1:4173',
      extraHTTPHeaders: { Accept: 'application/json' },
    });
    await use(ctx);
    // Bắt buộc teardown để giải phóng tài nguyên
    await ctx.dispose();
  },
});

export { expect };
