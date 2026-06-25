import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  
  // Additional login page elements
  readonly forgotPasswordLink: Locator;
  readonly googleLoginButton: Locator;

  // Forgot password elements (kept here for simplicity)
  readonly forgotPasswordEmailInput: Locator;
  readonly sendResetLinkButton: Locator;

  constructor(page: Page) {
    super(page);
    // POM BEST PRACTICE: Use user-facing locators where possible, but mapping to user's specific HTML requirements here
    this.emailInput = page.getByRole('textbox', { name: /email address/i }).or(page.locator('input[type="email"]'));
    this.passwordInput = page.locator('input[type="password"]');
    this.loginButton = page.locator('button[type="submit"]');

    // Social & Utility Links
    this.forgotPasswordLink = page.getByText('Forgot Password?');
    this.googleLoginButton = page.getByRole('button', { name: /Google/i });

    // Forgot Password Flow
    this.forgotPasswordEmailInput = page.locator('input[type="email"]');
    this.sendResetLinkButton = page.getByRole('button', { name: /Send reset link/i });
  }

  async login(email: string, password: string) {
    await this.page.heal.fill(this.emailInput, 'Email input field', email);
    await this.page.heal.fill(this.passwordInput, 'Password input field', password);
    await this.page.heal.click(this.loginButton, 'Login button');
  }

  // Wrapper method for generic text assertions
  getAlertMessage(text: string | RegExp) {
    return this.page.getByText(text);
  }
}
