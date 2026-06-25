import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class HrCandidatesPage extends BasePage {
  readonly candidatesSidebarLink: Locator;
  readonly advancedFiltersButton: Locator;
  readonly allJobsButton: Locator;
  readonly initiatePhaseButton: Locator;

  constructor(page: Page) {
    super(page);
    
    // Locator for "Candidates" in the sidebar
    this.candidatesSidebarLink = page.locator('a, button').filter({ hasText: 'Candidates' }).first();
    
    // Locator for Advanced Filters button
    this.advancedFiltersButton = page.locator('button').filter({ hasText: 'Advanced Filters' }).or(page.locator('button').filter({ has: page.locator('svg.lucide-sliders-horizontal') })).first();

    // Locator for "All Jobs" button
    this.allJobsButton = page.getByRole('button', { name: 'All Jobs', exact: true });

    // Locator for the "Initiate Phase" button
    this.initiatePhaseButton = page.getByRole('button', { name: 'Initiate Phase' }).or(page.getByText('Initiate Phase', { exact: true })).first();
  }

  async clickCandidatesSidebar() {
    await this.page.heal.click(this.candidatesSidebarLink, 'Candidates sidebar link');
  }

  async clickAdvancedFilters() {
    await this.page.heal.click(this.advancedFiltersButton, 'Advanced Filters button');
  }

  async clickElementRightOfAllJobs() {
    // Wait for "All Jobs" to be visible
    await this.allJobsButton.waitFor({ state: 'visible' });
    // Click the first job posting button to the right of "All Jobs"
    await this.page.heal.click(this.page.locator('button:right-of(:text("All Jobs"))').first(), 'Job filter button to the right of All Jobs');
  }

  async clickInitiatePhase() {
    await this.page.heal.click(this.initiatePhaseButton, 'Initiate Phase button');
  }
}
