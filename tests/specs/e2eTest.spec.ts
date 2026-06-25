import { test, expect } from '../fixtures';
import { E2eTestPage } from '../pages/e2eTest';
import { USERS } from '../utils/testData';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';

test.describe.configure({ mode: 'serial' });

test.describe('End to End Test - Post Job', () => {
  let e2ePage: E2eTestPage;

  test.beforeEach(async ({ page }) => {
    e2ePage = new E2eTestPage(page);

    // Log in as a recruiter
    const homePage = new HomePage(page);
    await homePage.goto();
    await homePage.navigateToLogin();

    const loginPage = new LoginPage(page);
    await loginPage.login(USERS.recruiter.email, USERS.recruiter.password);


    // Wait for the dashboard to load
    await expect(page).toHaveURL(/.*\/hr.*/);
  });

  test('Create a new Job Posting', async ({ page }) => {
    // Intercept the API call to verify it's made
    const responsePromise = page.waitForResponse(
      (response) => response.url().includes('/api/jobs') && response.request().method() === 'POST'
    );

    // Click "Post Job" from sidebar
    await page.heal.click(e2ePage.postJobSidebarButton, 'Post Job sidebar button');

    // Fill job-title
    await page.heal.fill(e2ePage.jobTitleInput, 'Job title input', 'Software Quality Assurance Engineer');

    // Fill Description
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

Health and wellness coverage`;

    await page.heal.fill(e2ePage.jobDescriptionInput, 'Job description input', descriptionText);

    // Fill Location
    await page.heal.fill(e2ePage.locationInput, 'Location input', 'Cairo, Egypt');

    // Click "Full time"
    await page.heal.click(e2ePage.fullTimeOption, 'Full time option');

    // Fill salary range
    await page.heal.fill(e2ePage.salaryRangeInput, 'Salary range input', '2000$ - 4000$');

    // Click on date picker "Application deadline" and choose "30" date
    await e2ePage.selectDate('30');

    // Click on "required skills" field and fill with "test" and click enter
    await e2ePage.selectRequiredSkill('test');

    // Click on "creat Job"
    await page.heal.click(e2ePage.createJobButton, 'Create Job button');

    // Verify it should call "https://revup-backend-production.up.railway.app/api/jobs" api
    const response = await responsePromise;
    expect(response.status()).toBeGreaterThanOrEqual(200);
    expect(response.status()).toBeLessThan(300);
  });
});

test.describe('End to End Test - Seeker', () => {
  let e2ePage: E2eTestPage;

  test.beforeEach(async ({ page }) => {
    e2ePage = new E2eTestPage(page);

    // Log in as a seeker
    const homePage = new HomePage(page);
    await homePage.goto();
    await homePage.navigateToLogin();

    const loginPage = new LoginPage(page);
    await loginPage.login(USERS.seeker.email, USERS.seeker.password);

    // Wait for the dashboard to load
    await expect(page).toHaveURL(/.*\/dashboard.*/);
  });

  test('Seeker applies for a job', async ({ page }) => {
    // Intercept the recommended API call
    const recommendedJobsPromise = page.waitForResponse(
      (response) => response.url().includes('/api/jobs/recommended') && response.request().method() === 'GET'
    );

    // Navigate to job posts from side bar
    await page.heal.click(e2ePage.jobPostsSidebarButton, 'Job Posts sidebar button');

    // Verify it should call the recommended jobs API
    const recommendedResponse = await recommendedJobsPromise;
    expect(recommendedResponse.status()).toBeGreaterThanOrEqual(200);
    expect(recommendedResponse.status()).toBeLessThan(300);

    // Click on "apply now" .first
    await page.heal.click(e2ePage.applyNowButton.first(), 'Apply Now button');

    // Click on "Submit application"
    await page.heal.click(e2ePage.submitApplicationButton, 'Submit application button');

    // Verify it should show a message "application submitted"
    // Since this runs against a shared backend, the user might have already applied
    await expect(
      page.getByText(/application submitted/i).first().or(page.getByText(/already applied/i).first())
    ).toBeVisible({ timeout: 15000 });
  });
});

test.describe('End to End Test - Initiate Phase', () => {
  test.beforeEach(async ({ page }) => {
    // Log in as a recruiter
    const homePage = new HomePage(page);
    await homePage.goto();
    await homePage.navigateToLogin();

    const loginPage = new LoginPage(page);
    await loginPage.login(USERS.recruiter.email, USERS.recruiter.password);

    // Wait for the dashboard to load
    await expect(page).toHaveURL(/.*\/hr.*/);
  });

  test('Recruiter initiates phase for a candidate', async ({ page }) => {
    // navigate to "Candidates" from side bar
    await page.heal.click(page.getByRole('link', { name: /Candidates/i }).or(page.getByText(/Candidates/i)).first(), 'Candidates sidebar link');

    // click "Advanced filters"
    await page.heal.click(page.getByRole('button', { name: /Advanced Filters/i }).or(page.locator('button').filter({ has: page.locator('svg.lucide-sliders-horizontal') })).first(), 'Advanced Filters button');

    // click on the first element on the right of "All jobs" or || "Software quality assurance engineer".first
    // Wait for the jobs to be populated, we use the text selector as an alternative
    await page.heal.click(page.getByRole('button', { name: /Software Quality Assurance Engineer/i }).first(), 'Software Quality Assurance Engineer job option');

    // Wait for candidates to load
    await page.waitForTimeout(2000);

    // Intercept the /api/applications/:id/status API call
    const initiatePhasePromise = page.waitForResponse(
      (response) => response.url().includes('/api/applications/') && response.url().includes('/status') && (response.request().method() === 'PATCH' || response.request().method() === 'PUT')
    );

    // click on "initiate phase"
    await page.heal.click(page.getByRole('button', { name: /Initiate Phase/i }).or(page.getByText(/Initiate Phase/i)).first(), 'Initiate Phase button');

    // verify API was called
    const response = await initiatePhasePromise;
    expect(response.status()).toBeGreaterThanOrEqual(200);
    expect(response.status()).toBeLessThan(300);
  });
});

test.describe('End to End Test - Assessment', () => {
  test.beforeEach(async ({ page }) => {
    // Log in as a seeker
    const homePage = new HomePage(page);
    await homePage.goto();
    await homePage.navigateToLogin();

    const loginPage = new LoginPage(page);
    await loginPage.login(USERS.seeker.email, USERS.seeker.password);

    // Wait for the dashboard to load
    await expect(page).toHaveURL(/.*\/dashboard.*/);
  });

  test('Seeker takes an assessment', async ({ page }) => {
    // click on application tracker from side bar
    await page.heal.click(page.getByRole('link', { name: /Application Tracker/i }).or(page.getByText(/Application Tracker/i)).first(), 'Application Tracker link');

    // Setup network intercepts
    const startPromise = page.waitForResponse(res => res.url().includes('/api/interview/start') && res.request().method() === 'POST');
    const questionPromise = page.waitForResponse(res => res.url().includes('/api/interview/') && res.url().includes('/question') && res.request().method() === 'GET');

    // click on "Start Assessment" button (scroll into view first as requested)
    const startButton = page.getByRole('button', { name: /Start Assessment/i }).first();
    await startButton.scrollIntoViewIfNeeded();
    await page.heal.click(startButton, 'Start Assessment button');

    // click on "I Understand, Start Assessment"
    await page.heal.click(page.getByRole('button', { name: /I Understand, Start Assessment/i }), 'I Understand, Start Assessment button');

    // expect to call /api/interview/start and /api/interview/59/question
    const startRes = await startPromise;
    expect(startRes.status()).toBeGreaterThanOrEqual(200);
    expect(startRes.status()).toBeLessThan(300);

    const questionRes = await questionPromise;
    expect(questionRes.status()).toBeGreaterThanOrEqual(200);

    // Wait for question UI to render
    await page.waitForTimeout(2000);

    // switch tabs and go back to the tab
    const trackPromise = page.waitForResponse(res => res.url().includes('/api/interview/') && res.url().includes('/track') && res.request().method() === 'POST');
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      document.dispatchEvent(new Event('visibilitychange'));
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
      document.dispatchEvent(new Event('visibilitychange'));
    });

    // expect to call track api
    await trackPromise;

    // Helper for submitting answers
    const submitAnswer = async (waitForEndpoint: 'track' | 'answer') => {
      const submitBtn = page.getByRole('button', { name: /Submit Answer/i });
      await submitBtn.scrollIntoViewIfNeeded();
      await expect(submitBtn).toBeEnabled({ timeout: 10000 }); // Ensure it's enabled

      const promise = page.waitForResponse(res => res.url().includes(`/api/interview/`) && res.url().includes(`/${waitForEndpoint}`) && res.request().method() === 'POST');
      await page.heal.click(submitBtn, 'Submit Answer button');
      await promise;
      await page.waitForTimeout(2000); // Wait for next question to render
    };

    // choose the first element in "Select the correct answer:" field
    const option1 = page.locator('button.w-full.text-left').first();
    await expect(option1).toBeVisible();
    await option1.scrollIntoViewIfNeeded();
    await page.heal.click(option1, 'First option');
    // click on "submit answer" - expect to call answer api
    await submitAnswer('answer');

    // choose the first element in "Select the correct answer:" field
    const option2 = page.locator('button.w-full.text-left').first();
    await expect(option2).toBeVisible();
    await option2.scrollIntoViewIfNeeded();
    await page.heal.click(option2, 'Second option');
    // click on "submit answer" - expect to call answer api
    await submitAnswer('answer');

    // in the text field input a string paragraph
    const textarea1 = page.locator('textarea').first();
    await expect(textarea1).toBeVisible();
    await textarea1.scrollIntoViewIfNeeded();
    await page.heal.fill(textarea1, 'Answer textarea', 'This is my short answer for the assessment question.');
    // click on "submit answer" - expect to call answer api
    await submitAnswer('answer');

    // in the text field input a string paragraph
    const textarea2 = page.locator('textarea').first();
    await expect(textarea2).toBeVisible();
    await textarea2.scrollIntoViewIfNeeded();
    await page.heal.fill(textarea2, 'Answer textarea', 'This is my technical answer detailing the steps required.');
    // click on "submit answer" - expect to call answer api
    await submitAnswer('answer');

    // in the text field input a string paragraph
    const textarea3 = page.locator('textarea').first();
    await expect(textarea3).toBeVisible();
    await textarea3.scrollIntoViewIfNeeded();
    await page.heal.fill(textarea3, 'Answer textarea', 'In this scenario, I would prioritize communication and documentation.');
    // click on "submit answer" - expect to call answer api
    await submitAnswer('answer');

    // in the code field input a string paragraph
    const codeArea = page.locator('.monaco-editor textarea');
    await expect(codeArea).toBeVisible({ timeout: 30000 });
    await codeArea.scrollIntoViewIfNeeded();
    await page.heal.fill(codeArea, 'Code area input', 'function solution() {\n  return true;\n}');

    // click on "submit answer" - expect to call answer and report
    const finalSubmit = page.getByRole('button', { name: /Submit Answer/i });
    await finalSubmit.scrollIntoViewIfNeeded();
    await expect(finalSubmit).toBeEnabled({ timeout: 10000 });

    const finalAnswerPromise = page.waitForResponse(res => res.url().includes('/api/interview/') && res.url().includes('/answer') && res.request().method() === 'POST');
    const reportPromise = page.waitForResponse(res => res.url().includes('/api/interview/') && res.url().includes('/report') && res.request().method() === 'GET');
    await page.heal.click(finalSubmit, 'Final Submit Answer button');
    await finalAnswerPromise;
    await reportPromise;

    // expect to have text "Assessment Completed!"
    await expect(page.getByText(/Assessment Completed!/i)).toBeVisible({ timeout: 15000 });
  });
});

test.describe('End to End Test - Schedule Interview', () => {
  test.beforeEach(async ({ page }) => {
    // Log in as a recruiter
    const homePage = new HomePage(page);
    await homePage.goto();
    await homePage.navigateToLogin();

    const loginPage = new LoginPage(page);
    await loginPage.login(USERS.recruiter.email, USERS.recruiter.password);

    // Wait for the dashboard to load
    await expect(page).toHaveURL(/.*\/hr.*/);
  });

});
