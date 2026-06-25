import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class HrPage extends BasePage {
  readonly notificationsButton: Locator;
  readonly searchInput: Locator;
  
  // Post Job Locators
  readonly postJobButton: Locator;
  readonly jobTitleInput: Locator;
  readonly jobDescriptionInput: Locator;
  readonly locationInput: Locator;
  readonly fullTimeOption: Locator;
  readonly salaryRangeInput: Locator;
  readonly requiredSkillsInput: Locator;
  readonly createJobButton: Locator;
  
  readonly totalCandidatesCard: Locator;
  readonly activeJobPostsCard: Locator;
  readonly interviewsTodayCard: Locator;
  readonly shortlistedCard: Locator;

  constructor(page: Page) {
    super(page);

    // Navigation and headers
    this.notificationsButton = page.locator('button').filter({ has: page.locator('svg.lucide-bell') });
    this.searchInput = page.getByPlaceholder(/Search candidates, jobs/i).or(page.getByPlaceholder(/Search/i)).first();
    this.postJobButton = page.getByRole('button', { name: /Post Job/i }).or(page.getByText(/Post a Job/i));

    // Post Job Form
    this.jobTitleInput = page.getByLabel(/Job Title/i).or(page.getByPlaceholder(/Job Title/i)).first();
    this.jobDescriptionInput = page.getByLabel(/Description/i).or(page.locator('textarea')).first();
    this.locationInput = page.getByLabel(/Location/i).or(page.getByPlaceholder(/Location/i)).first();
    this.fullTimeOption = page.getByRole('button', { name: 'Full-time' });
    this.salaryRangeInput = page.getByLabel(/Salary Range/i).or(page.getByPlaceholder(/Salary Range/i)).first();
    
    // Dropdowns and complex inputs
    this.requiredSkillsInput = page.getByPlaceholder(/Search skills/i);
    this.createJobButton = page.getByRole('button', { name: /Create Job/i }).or(page.getByText(/Create Job/i, { exact: true }));
    
    // Stats Cards
    this.totalCandidatesCard = page.getByText('Total Candidates', { exact: true });
    this.activeJobPostsCard = page.getByText('Active Job Posts', { exact: true });
    this.interviewsTodayCard = page.getByText('Interviews Today', { exact: true });
    this.shortlistedCard = page.getByText('Shortlisted', { exact: true }).first();
  }

  setupHrDashboardLoadListeners() {
    // Playwright auto-waits for elements to be visible before interacting.
    return Promise.resolve();
  }

  async clickNotificationsButton() {
    await this.page.heal.click(this.notificationsButton, 'Notifications button');
  }

  async searchJobs(query: string) {
    await this.page.heal.fill(this.searchInput, 'Search candidates, jobs input', query);
    await this.searchInput.press('Enter');
  }

  async clickTotalCandidates() {
    await this.page.heal.click(this.totalCandidatesCard, 'Total Candidates card');
  }

  async clickActiveJobPosts() {
    await this.page.heal.click(this.activeJobPostsCard, 'Active Job Posts card');
  }

  async clickInterviewsToday() {
    await this.page.heal.click(this.interviewsTodayCard, 'Interviews Today card');
  }

  async clickShortlisted() {
    await this.page.heal.click(this.shortlistedCard, 'Shortlisted candidates card');
  }

  async openPostJobModal() {
    await this.page.heal.click(this.postJobButton, 'Post a Job button');
  }


  async selectRequiredSkill(skill: string) {
    await this.page.heal.fill(this.requiredSkillsInput, 'Required skills search input', skill);
    // The input has an onKeyDown handler that selects the first match when Enter is pressed!
    // This is much safer than trying to click a dropdown that might close via onBlur
    await this.page.waitForTimeout(300); // small stability wait for React state to process the filter
    await this.requiredSkillsInput.press('Enter');
  }

  async submitJobCreation() {
    await this.page.heal.click(this.createJobButton, 'Create Job button');
  }
}
