import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class E2eTestPage extends BasePage {
  readonly postJobSidebarButton: Locator;
  readonly jobTitleInput: Locator;
  readonly jobDescriptionInput: Locator;
  readonly locationInput: Locator;
  readonly fullTimeOption: Locator;
  readonly salaryRangeInput: Locator;
  readonly applicationDeadlineTrigger: Locator;
  readonly requiredSkillsInput: Locator;
  readonly createJobButton: Locator;

  // Seeker locators
  readonly jobPostsSidebarButton: Locator;
  readonly applyNowButton: Locator;
  readonly submitApplicationButton: Locator;

  constructor(page: Page) {
    super(page);

    this.postJobSidebarButton = page.getByRole('button', { name: /Post Job/i }).or(page.getByText(/Post a Job/i)).first();
    this.jobTitleInput = page.getByLabel(/Job Title/i).or(page.getByPlaceholder(/Job Title/i)).first();
    this.jobDescriptionInput = page.getByLabel(/Description/i).or(page.locator('textarea').first());
    this.locationInput = page.getByLabel(/Location/i).or(page.getByPlaceholder(/Location/i)).first();
    this.fullTimeOption = page.getByRole('button', { name: 'Full-time' });
    this.salaryRangeInput = page.getByLabel(/Salary Range/i).or(page.getByPlaceholder(/Salary Range/i)).first();
    
    // Application Deadline popover trigger
    this.applicationDeadlineTrigger = page.locator('button').filter({ hasText: 'Pick a date' }).or(page.locator('button').filter({ has: page.locator('svg.lucide-calendar') })).first();

    this.requiredSkillsInput = page.getByPlaceholder(/Search skills/i);
    this.createJobButton = page.getByRole('button', { name: /Create Job/i }).or(page.getByText(/Create Job/i, { exact: true }));

    // Seeker locators
    this.jobPostsSidebarButton = page.getByRole('link', { name: /Job Posts/i }).or(page.getByText(/Job Posts/i)).first();
    this.applyNowButton = page.getByRole('button', { name: /Apply Now/i }).or(page.getByText(/Apply Now/i));
    this.submitApplicationButton = page.getByRole('button', { name: /Submit application/i }).or(page.getByText(/Submit application/i));
  }

  async selectDate(dateStr: string) {
    await this.page.heal.click(this.applicationDeadlineTrigger, 'Application Deadline trigger');
    await this.page.heal.click(this.page.getByText(dateStr, { exact: true }).first(), `Date ${dateStr} in the calendar popover`, { force: true });
  }

  async selectRequiredSkill(skill: string) {
    await this.page.heal.fill(this.requiredSkillsInput, 'Required skills search input', skill);
    await this.page.waitForTimeout(500); // Wait for the dropdown to filter
    await this.requiredSkillsInput.press('Enter');
  }
}
