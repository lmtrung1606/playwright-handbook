import { test, expect } from '@playwright/test';

test.describe('Bài tập C01: One test = One behavior & Cấu trúc AAA', () => {
  test('Thêm công việc mới vào danh sách', async ({ page }) => {
    await page.goto('/');
    // Hành vi 1: Thêm task
    await page.getByLabel('New task').fill('Học xong C01');
    await page.getByRole('button', { name: 'Add task' }).click();
    await expect(page.getByRole('status')).toHaveText('Added: Học xong C01');
  });

  test('Chọn gói cước Pro trong bảng Plans table', async ({ page }) => {
    await page.goto('/');
    // Hành vi 2: Chọn gói cước Pro
    await page.getByRole('row').filter({ hasText: 'Pro' }).getByRole('button', { name: 'Select' }).click();
    await expect(page.getByTestId('selected-plan')).toHaveText('Selected: Pro');
  });
});
