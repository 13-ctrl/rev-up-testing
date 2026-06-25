import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class SignUpPage extends BasePage {
  readonly jobSeekerOption: Locator;
  readonly fullNameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly createAccountButton: Locator;
  readonly googleSignUpButton: Locator;
  readonly githubSignUpButton: Locator;

  constructor(page: Page) {
    super(page);
    // Locators based on user requirements
    this.jobSeekerOption = page.getByRole('button', { name: 'Job seeker', exact: true }).first();
    this.fullNameInput = page.getByRole('textbox', { name: /Full name/i }).or(page.locator('input[type="text"]'));
    this.emailInput = page.getByRole('textbox', { name: /Email address/i }).or(page.locator('input[type="email"]'));
    this.passwordInput = page.locator('input[type="password"]');
    this.createAccountButton = page.getByRole('button', { name: /Create Account/i });
    this.googleSignUpButton = page.getByRole('button', { name: /Google/i });
    this.githubSignUpButton = page.getByRole('button', { name: /GitHub/i });
  }

  async selectJobSeeker() {
    await this.page.heal.click(this.jobSeekerOption, 'Job seeker option button');
  }

  async fillSignUpForm(fullName: string, email: string, password: string) {
    await this.page.heal.fill(this.fullNameInput, 'Full name input field', fullName);
    await this.page.heal.fill(this.emailInput, 'Email input field', email);
    await this.page.heal.fill(this.passwordInput, 'Password input field', password);
  }

  async clickCreateAccount() {
    await this.page.heal.click(this.createAccountButton, 'Create Account button');
  }

  getAlertMessage(text: string | RegExp) {
    return this.page.getByText(text);
  }
}
