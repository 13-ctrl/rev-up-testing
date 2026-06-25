import { Page } from '@playwright/test';
import { HealPage } from 'healwright';

export class BasePage {
  readonly page: HealPage;

  constructor(page: Page | HealPage) {
    this.page = page as HealPage;
  }

  // Playwright automatically uses the `baseURL` defined in `playwright.config.ts`.
  // When you call this navigate function, passing '/' will resolve to 'http://localhost:5173/'
  async navigate(path: string = '/') {
    await this.page.goto(path);
  }

  async getTitle() {
    return await this.page.title();
  }

  // Common utility function across all pages
  async waitForPageLoad() {
    await this.page.waitForLoadState('networkidle');
  }
}
