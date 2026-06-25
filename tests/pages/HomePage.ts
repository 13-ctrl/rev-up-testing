import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  // Define elements found on the Home Page
  readonly loginLink: Locator;
  readonly signupLink: Locator;
  readonly getStartedButton: Locator;

  constructor(page: Page) {
    super(page);
    // POM BEST PRACTICE: Use user-facing locators (roles, text, placeholders)
    // The user specifically requested looking for <a href="/login">
    this.loginLink = page.getByRole('link', { name: 'Log In', exact: true });
    this.signupLink = page.getByRole('link', { name: /signup|sign up|register/i });
    this.getStartedButton = page.getByRole('link', { name: 'Get Started', exact: true }).or(page.getByRole('button', { name: 'Get Started', exact: true }));
  }

  // Uses the BasePage's navigate method to go to the root URL
  async goto() {
    await this.navigate('/');
  }

  // Encapsulate actions that a user can perform on this page
  async navigateToLogin() {
    await this.page.heal.click(this.loginLink, 'Log In link');
  }

  async navigateToSignup() {
    await this.page.heal.click(this.signupLink, 'Sign up link');
  }

  async clickGetStarted() {
    await this.page.heal.click(this.getStartedButton, 'Get Started button');
  }
}
