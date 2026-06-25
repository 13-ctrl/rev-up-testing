import { test, expect } from '../fixtures';
import { HrCandidatesPage } from '../pages/Hr-CandidatesPage';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { USERS } from '../utils/testData';

test.describe('HR Candidates', () => {
  let candidatesPage: HrCandidatesPage;
  let loginPage: LoginPage;
  let homePage: HomePage;

  test.beforeEach(async ({ page }) => {
    candidatesPage = new HrCandidatesPage(page);
    loginPage = new LoginPage(page);
    homePage = new HomePage(page);

    // Login as HR before each test case
    await homePage.goto();
    await homePage.navigateToLogin();
    await loginPage.login(USERS.recruiter.email, USERS.recruiter.password);
    
    // Ensure dashboard is loaded
    await expect(page).toHaveURL(/.*\/hr/);
  });

  test('Initiate phase calls the status update API', async ({ page }) => {
    // 1. From side bar click on "Candidates"
    await candidatesPage.clickCandidatesSidebar();

    // Wait for the candidates page to load
    await expect(page).toHaveURL(/.*\/hr\/candidates/);

    // Set up a listener for the application status update API
    const statusUpdatePromise = page.waitForResponse(res => 
      res.url().match(/api\/applications\/\d+\/status/) && 
      ['PUT', 'POST', 'PATCH'].includes(res.request().method())
    );

    // 2. Click the Advanced Filters icon (SVG element mentioned by user)
    await candidatesPage.clickAdvancedFilters();

    // Wait briefly to ensure the filters expand
    await page.waitForTimeout(500);

    // 3. Click on the first element on the right of "All Jobs"
    await candidatesPage.clickElementRightOfAllJobs();

    // 4. Click on "Initiate Phase" button
    await candidatesPage.clickInitiatePhase();

    // 5. It should call the specified API
    const response = await statusUpdatePromise;
    expect(response.status()).toBe(200);
  });
});
