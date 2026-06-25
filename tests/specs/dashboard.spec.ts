import { test, expect } from '../fixtures';
import { DashboardPage } from '../pages/DashboardPage';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { USERS } from '../utils/testData';

test.describe('Dashboard Features', () => {
  let dashboardPage: DashboardPage;
  let loginPage: LoginPage;
  let homePage: HomePage;

  test.beforeEach(async ({ page }) => {
    dashboardPage = new DashboardPage(page);
    loginPage = new LoginPage(page);
    homePage = new HomePage(page);
    
    // Pre-condition: Login as job seeker
    await homePage.goto();
    await homePage.navigateToLogin();

    // Set up listeners for the dashboard APIs that fire right after login
    const dashboardLoadPromise = dashboardPage.setupDashboardLoadListeners();

    await loginPage.login(USERS.seeker.email, USERS.seeker.password);

    // Wait for all the dashboard data to load
    await dashboardLoadPromise;

    await expect(page).toHaveURL('http://localhost:5173/dashboard');
  });

  test('Click on "view matches" button navigates correctly', async ({ page }) => {
    await dashboardPage.clickViewMatches();
    await expect(page).toHaveURL('http://localhost:5173/dashboard/jobs');
    
    // Go one step back
    await page.goBack();
    await expect(page).toHaveURL('http://localhost:5173/dashboard');
  });

  test('Click on "Job application" text navigates correctly', async ({ page }) => {
    await dashboardPage.clickJobApplication();
    await expect(page).toHaveURL('http://localhost:5173/dashboard/applicationTracker');
    
    // Go one step back
    await page.goBack();
    await expect(page).toHaveURL('http://localhost:5173/dashboard');
  });

  test('Click on "Interviews Scheduled" text navigates correctly', async ({ page }) => {
    await dashboardPage.clickInterviewsScheduled();
    await expect(page).toHaveURL('http://localhost:5173/dashboard/schedule');
    
    // Go one step back
    await page.goBack();
    await expect(page).toHaveURL('http://localhost:5173/dashboard');
  });

  test('Click "Enrolled Courses" text navigates correctly', async ({ page }) => {
    await dashboardPage.clickEnrolledCourses();
    await expect(page).toHaveURL('http://localhost:5173/dashboard/learning?tab=my-courses');
    
    // Go one step back
    await page.goBack();
    await expect(page).toHaveURL('http://localhost:5173/dashboard');
  });

  test('Click on "Al Interviews Passed" text navigates correctly', async ({ page }) => {
    await dashboardPage.clickAlInterviewsPassed();
    await expect(page).toHaveURL('http://localhost:5173/dashboard/interviewHistory');
  });
});
