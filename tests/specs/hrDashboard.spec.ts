import { test, expect } from '../fixtures';
import { HrPage } from '../pages/HrDashboardPage';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { USERS } from '../utils/testData';

test.describe('HR Features', () => {
  let hrPage: HrPage;
  let loginPage: LoginPage;
  let homePage: HomePage;

  test.beforeEach(async ({ page }) => {
    hrPage = new HrPage(page);
    loginPage = new LoginPage(page);
    homePage = new HomePage(page);

    // 1. Navigate to the login page
    await homePage.goto();
    await homePage.navigateToLogin();

    // 2. Set up listeners for the HR dashboard APIs that fire right after login
    const dashboardLoadPromise = hrPage.setupHrDashboardLoadListeners();

    // 3. Perform the login with recruiter (HR) credentials
    await loginPage.login(USERS.recruiter.email, USERS.recruiter.password);

    // 4. Wait for all the dashboard data API calls to successfully trigger
    await dashboardLoadPromise;

    // 5. Assert that the dashboard has fully loaded
    await expect(page).toHaveURL('http://localhost:5173/hr');
  });

  test('HR dashboard loads successfully and triggers all required APIs', async ({ page }) => {
    // Because of beforeEach, we are already logged in and on the HR dashboard
    // The API calls and URL have already been asserted in beforeEach!
    // This test simply ensures the beforeEach executes successfully.
  });

  test('clicking on notification icon calls notifications API', async ({ page }) => {
    // Because of beforeEach, we are already logged in and on the HR dashboard
    await hrPage.clickNotificationsButton();
  });

  test('searching for a job calls the my-postings API and redirects', async ({ page }) => {
    // Search for "anas" and press enter
    await hrPage.searchJobs('anas');

    // Assert redirect
    await expect(page).toHaveURL(/.*\/hr\/candidates\?search=anas/);
  });

  test('post a job successfully', async ({ page }) => {
    // 1. Click "Post Job" and wait for APIs
    await hrPage.openPostJobModal();

    // 2. Fill Job Title
    await hrPage.jobTitleInput.fill('Juniour QA Engineer');

    // 3. Fill Description
    const descriptionText = `The Role
As a Software QA Engineer, you will play a critical role in our development lifecycle. You will be responsible for ensuring the reliability, performance, and security of our applications. You will work closely with cross-functional teams to transition traditional testing methods into modern, automated, and intelligent QA processes.

Key Responsibilities
Test Design & Execution: Develop, document, and execute comprehensive test plans and test cases (both manual and automated) for web applications and APIs.

UI & API Automation: Build and maintain robust automated testing frameworks from scratch using tools like Playwright and Selenium for front-end validation, and Postman for API testing.

Performance Testing: Conduct load and stress testing to identify system bottlenecks using tools like JMeter.

AI Integration in QA: Collaborate with the engineering team to explore and implement AI-driven test analysis, multi-agent QA systems, and self-healing automation scripts.

Defect Tracking: Identify, isolate, and track bugs throughout testing phases, working closely with developers to ensure timely resolutions.

Optimization: Apply algorithmic problem-solving skills to continuously optimize and reduce the execution time of automated test suites.

Requirements
Bachelor’s degree in Computer Science, Software Engineering, or a related technical field.

1–3 years of hands-on experience in Software Quality Assurance.

Strong understanding of software testing methodologies (Functional, Regression, Integration, and Performance testing).

Proven experience writing automated test scripts for UI and API validation.

Familiarity with version control systems (Git) and CI/CD pipelines.

Excellent analytical skills and a sharp eye for detail.

Nice to Have
Foundational knowledge of integrating AI models into software testing and quality control.

Familiarity with testing secure architectures (e.g., client-side encryption, cryptographic implementations).

ISTQB Foundation Level certification (or a solid understanding of its core principles).

Benefits
Competitive salary and performance bonuses.

Flexible working hours and remote-first culture.

Dedicated budget for continuous learning, upskilling roadmaps, and tech conferences.

Health and wellness coverage.`;
    await hrPage.jobDescriptionInput.fill(descriptionText);

    // 4. Fill Location
    await hrPage.locationInput.fill('Cairo, Egypt');

    // 5. Click "Full-time"
    await hrPage.fullTimeOption.click();

    // 6. Fill Salary Range
    await hrPage.salaryRangeInput.fill('2000$ - 4000$/Mon');

    // 7. Select first Required Skill for "test"
    await hrPage.selectRequiredSkill('test');

    // 9. Click Create Job and wait for APIs
    await hrPage.submitJobCreation();
  });

  test('navigates to total candidates page', async ({ page }) => {
    // Click on the Total Candidates card and wait for /my-postings
    await hrPage.clickTotalCandidates();
    
    // Assert redirect
    await expect(page).toHaveURL('http://localhost:5173/hr/candidates');
  });

  test('navigates to active job posts page', async ({ page }) => {
    // Click on the Active Job Posts card and wait for APIs
    await hrPage.clickActiveJobPosts();
    
    // Assert redirect
    await expect(page).toHaveURL('http://localhost:5173/hr/jobs');
  });

  test('navigates to interviews today page', async ({ page }) => {
    // Click on the Interviews Today card and wait for APIs
    await hrPage.clickInterviewsToday();
    
    // Assert redirect
    await expect(page).toHaveURL('http://localhost:5173/hr/interviews');
  });

  test('navigates to shortlisted candidates page', async ({ page }) => {
    // Click on the Shortlisted card and wait for APIs
    await hrPage.clickShortlisted();
    
    // Assert redirect
    await expect(page).toHaveURL(/.*\/hr\/candidates\?status=shortlisted/);
  });

  test('updates candidate status via radix dropdown', async ({ page }) => {
    // Wait for the candidates to load in the dashboard
    await page.waitForSelector('button[aria-haspopup="menu"]', { state: 'visible' });

    // Set up a listener for the application status update API
    const statusUpdatePromise = page.waitForResponse(res => 
      res.url().match(/api\/applications\/\d+\/status/) && res.request().method() === 'PUT'
    );

    // Click the status dropdown trigger on the first candidate card
    // The user specifically mentioned the radix id, so we use a CSS prefix match 
    // since the exact id like "radix-:r1:" changes on every render.
    await page.heal.click(page.locator('button[id^="radix-"][aria-haspopup="menu"]').first(), 'Status dropdown trigger on candidate card');
    
    // Choose the first element from the list (which is usually 'Applied')
    await page.heal.click(page.getByRole('menuitem').first(), 'First status menu item (Applied)');

    // Assert the API was triggered successfully
    const response = await statusUpdatePromise;
    expect(response.status()).toBe(200);
  });
});
