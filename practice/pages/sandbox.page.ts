import { type Locator, type Page } from '@playwright/test';

/**
 * Mẫu Page Object Model (POM) chuẩn cho AutoBase Practice Lab:
 * - Gom nhóm Locators ngữ nghĩa (getByRole / getByLabel / getByTestId)
 * - Đóng gói Actions lặp lại
 * - KHÔNG nhét business assertions vào trong POM (để file .spec.ts tự expect rõ ràng)
 */
export class SandboxPage {
  readonly page: Page;
  readonly newTaskInput: Locator;
  readonly addTaskButton: Locator;
  readonly statusBanner: Locator;
  readonly sessionBadge: Locator;

  constructor(page: Page) {
    this.page = page;
    this.newTaskInput = page.getByLabel('New task');
    this.addTaskButton = page.getByRole('button', { name: 'Add task' });
    this.statusBanner = page.getByRole('status');
    this.sessionBadge = page.getByTestId('session-badge');
  }

  async goto() {
    await this.page.goto('/');
  }

  async addTask(title: string) {
    await this.newTaskInput.fill(title);
    await this.addTaskButton.click();
  }

  taskCheckbox(title: string): Locator {
    return this.page.getByRole('checkbox', { name: `Done: ${title}` });
  }
}
