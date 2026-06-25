import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  readonly viewMatchesButton: Locator;
  readonly normalJobsLink: Locator;
  readonly jobApplicationLink: Locator;
  readonly interviewsScheduledLink: Locator;
  readonly enrolledCoursesLink: Locator;
  readonly alInterviewsPassedLink: Locator;


  constructor(page: Page) {
    super(page);
    // Using user-facing locators matching the requested text
    this.viewMatchesButton = page.getByRole('button', { name: /view matches/i }).or(page.getByRole('link', { name: /view matches/i })).or(page.getByText(/view matches/i));
    this.jobApplicationLink = page.getByText(/Job application/i);
    this.normalJobsLink = page.getByText(/Jobs/i);
    this.interviewsScheduledLink = page.getByText(/Interviews Scheduled/i);
    this.enrolledCoursesLink = page.getByText(/Enrolled Courses/i);
    this.alInterviewsPassedLink = page.getByText(/AI Interviews Passed/i);
  }

  setupDashboardLoadListeners() {
    // Playwright auto-waits for elements to be visible before clicking.
    // Waiting for specific API responses is flaky on slow backends and unnecessary.
    return Promise.resolve();
  }

  async clickViewMatches() {
    await this.page.heal.click(this.viewMatchesButton.first(), 'view matches button');
    await this.page.heal.click(this.normalJobsLink.first(), 'Jobs link');
  }

  async clickJobApplication() {
    await this.page.heal.click(this.jobApplicationLink.first(), 'Job application link');
  }

  async clickInterviewsScheduled() {
    await this.page.heal.click(this.interviewsScheduledLink.first(), 'Interviews scheduled link');
  }

  async clickEnrolledCourses() {
    await this.page.heal.click(this.enrolledCoursesLink.first(), 'Enrolled courses link');
  }

  async clickAlInterviewsPassed() {
    await this.page.heal.click(this.alInterviewsPassedLink.first(), 'AI interviews passed link');
  }
}
