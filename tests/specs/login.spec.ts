import { test, expect } from '../fixtures';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { USERS } from '../utils/testData';

test.describe('Home Page to Login Flow', () => {
  let homePage: HomePage;
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    // 1. Initialize Page Objects
    homePage = new HomePage(page);
    loginPage = new LoginPage(page);
    
    // 2. Navigate to Home Page
    await homePage.goto();
    
    // 3. BEST PRACTICE: Since all tests in this block test the login page, 
    // navigate to it here so you don't repeat it 7 times!
    await homePage.navigateToLogin();
  });

  test('seeker user role login goes to dashboard', async ({ page }) => {
    // We already navigated to login in beforeEach, so just assert and login!
    await expect(page).toHaveURL(/.*login/);
    
    // Set up Playwright to listen for both API calls BEFORE we trigger the login
    const loginRequestPromise = page.waitForResponse(response => response.url() === 'https://revup-backend-production.up.railway.app/api/auth/login' && response.request().method() === 'POST'
    );
    const meRequestPromise = page.waitForResponse(response => response.url() === 'https://revup-backend-production.up.railway.app/api/auth/me' && response.request().method() === 'GET'
    );

    // BEST PRACTICE: Use testData instead of hardcoded strings
    await loginPage.login(USERS.seeker.email, USERS.seeker.password);

    // Assert that both API endpoints were called
    await Promise.all([loginRequestPromise, meRequestPromise]);

    await expect(page).toHaveURL('http://localhost:5173/dashboard');
    await expect(loginPage.getAlertMessage('Welcome back, ')).toBeVisible();
  });

  test('recruiter user role login goes to hr', async ({ page }) => {
    await loginPage.login(USERS.recruiter.email, USERS.recruiter.password);
    await expect(page).toHaveURL('http://localhost:5173/hr');
    
  });

  test('admin user role login goes to admin', async ({ page }) => {
    await loginPage.login(USERS.admin.email, USERS.admin.password);
    await expect(page).toHaveURL('http://localhost:5173/admin');
  });

  test('login fails when fields are empty', async ({ page }) => {
    await loginPage.login('', '');
    await expect(loginPage.getAlertMessage('Email and password are required.')).toBeVisible();
  });

  test('login fails with incorrect credentials', async ({ page }) => {
    await loginPage.login('wrong@example.com', 'wrongpassword');
    await expect(loginPage.getAlertMessage('Invalid email or password.')).toBeVisible();
  });

  test('login fails with invalid email format', async ({ page }) => {
    await loginPage.login('invalidemailformat', 'P12345678');
    await expect(loginPage.getAlertMessage('Invalid email format.')).toBeVisible();
  });

  test('login handles excessively long inputs', async ({ page }) => {
    const longString = 'a'.repeat(10000);
    await loginPage.login(`${longString}@example.com`, longString);
    await expect(loginPage.getAlertMessage(/Validation failed./i)).toBeVisible();
  });

  test('login fails with SQL injection attempt', async ({ page }) => {
    await loginPage.login(USERS.seeker.email, "' OR 1=1 --");
    await expect(loginPage.getAlertMessage(/Invalid email/i)).toBeVisible();
  });

  test('password field is case-sensitive', async ({ page }) => {
    // Assuming the real password starts with a capital letter, we force it to lowercase
    const wrongCasePassword = USERS.seeker.password.toLowerCase();
    await loginPage.login(USERS.seeker.email, wrongCasePassword);
    
    await expect(loginPage.getAlertMessage('Invalid email or password.')).toBeVisible();
  });

  test('forgot password flow triggers API call', async ({ page }) => {
    // 1. Click on button text "Forgot Password?"
    // (We are already on the login page due to beforeEach)
    await page.heal.click(loginPage.forgotPasswordLink, 'Forgot Password link');
    
    // 2. It should redirect to http://localhost:5173/forgot-password
    await expect(page).toHaveURL('http://localhost:5173/forgot-password');

    // 3. In email field enter the email
    await page.heal.fill(loginPage.forgotPasswordEmailInput, 'Forgot Password email input', 'anaselbaioomy789@gmail.com');

    // 4. Set up Playwright to listen for the specific API call BEFORE we click the button
    const requestPromise = page.waitForResponse(response => response.url() === 'https://revup-backend-production.up.railway.app/api/auth/forgot-password' && response.request().method() === 'POST'
    );

    // 5. Click on button "Send reset link"
    await page.heal.click(loginPage.sendResetLinkButton, 'Send reset link button');

    // 6. Assert it called the API
    const response = await requestPromise;
    expect(response).toBeTruthy();
    expect(response.url()).toBe('https://revup-backend-production.up.railway.app/api/auth/forgot-password');
  });

  test('login with Google redirects and triggers expected Google APIs', async ({ page }) => {
    // Set up Playwright to listen for the specific Google API calls BEFORE we click the button.
    // We use .includes() because Google adds dynamic query parameters (like f.sid, _reqid) that change every time.
    const browserInfoRequestPromise = page.waitForResponse(response => response.url().includes('accounts.google.com/v3/signin/_/AccountsSignInUi/browserinfo')
    );
    const playLogRequestPromise = page.waitForResponse(response => response.url().includes('play.google.com/log')
    );

    // Click on button "Google"
    await page.heal.click(loginPage.googleLoginButton, 'Google login button');

    // Assert it redirects to "sign in with google"
    await expect(page).toHaveURL(/.*accounts\.google\.com.*/);

    // Assert that both Google APIs were called
    const [browserInfoReq, playLogReq] = await Promise.all([
      browserInfoRequestPromise,
      playLogRequestPromise
    ]);

    expect(browserInfoReq).toBeTruthy();
    expect(playLogReq).toBeTruthy();
  });
});

