import { test, expect } from '../fixtures';
import { HomePage } from '../pages/HomePage';
import { SignUpPage } from '../pages/SignUpPage';

test.describe('Sign Up Flow', () => {
  let homePage: HomePage;
  let signUpPage: SignUpPage;

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    signUpPage = new SignUpPage(page);
    
    // Navigate to Home Page before starting the flow
    await homePage.goto();
  });

  test('job seeker sign up redirects to dashboard and calls register API', async ({ page }) => {
    // 1. Click on button "Get Started" from home page
    await homePage.clickGetStarted();

    // 2. Assert it redirects to http://localhost:5173/signup
    await expect(page).toHaveURL('http://localhost:5173/signup');

    // 4. Fill input fields (Full name, Email address, Password)
    // We generate a random email so the test doesn't fail on subsequent runs due to "email already exists"
    const randomEmail = `newuser${Date.now()}@example.com`;
    await signUpPage.fillSignUpForm('New Seeker', randomEmail, 'P@ssw0rd123!');

    // 5. Setup listeners for the API calls BEFORE submitting the form
    const registerRequestPromise = page.waitForResponse(response => response.url() === 'https://revup-backend-production.up.railway.app/api/auth/register' && response.request().method() === 'POST'
    );
    const meRequestPromise = page.waitForResponse(response => response.url() === 'https://revup-backend-production.up.railway.app/api/auth/me' && response.request().method() === 'GET'
    );

    // 6. Click on button "Create Account"
    await signUpPage.clickCreateAccount();

    // 7. Assert it triggers APIs
    const [registerRequest, meRequest] = await Promise.all([registerRequestPromise, meRequestPromise]);
    expect(registerRequest).toBeTruthy();
    expect(meRequest).toBeTruthy();

    // 8. Assert it goes to dashboard
    await expect(page).toHaveURL('http://localhost:5173/dashboard');
  });

  test('sign up fails with empty fields', async ({ page }) => {
    await page.goto('http://localhost:5173/signup');
    // Submit without filling anything
    await signUpPage.clickCreateAccount();
    
    // Depending on the app, this could be a browser HTML5 validation or a custom alert.
    // We look for common error keywords. Adjust the exact string based on your UI!
     await expect(signUpPage.getAlertMessage(/Full name is required|Email is required|Password is required/i).first()).toBeVisible();
  });

  test('sign up fails with an already registered email', async ({ page }) => {
    await page.goto('http://localhost:5173/signup');
    // Using an email that we know already exists in the database
    await signUpPage.fillSignUpForm('Existing User', 'anaselbaioomy789@gmail.com', 'P@ssw0rd123!');
    await signUpPage.clickCreateAccount();
    
    // Typically backend returns an error message
    await expect(signUpPage.getAlertMessage("Email already registered.")).toBeVisible();
  });

  test('sign up fails with a weak password', async ({ page }) => {
    await page.goto('http://localhost:5173/signup');
    // Using a password that is usually too short (e.g. 3 chars)
    await signUpPage.fillSignUpForm('Weak Password User', `test${Date.now()}@example.com`, '123');
    await signUpPage.clickCreateAccount();
    
   await expect(signUpPage.getAlertMessage(`Password must be at least 8 characters`)).toBeVisible();
  });

  test('sign up fails with invalid email format', async ({ page }) => {
    await page.goto('http://localhost:5173/signup');
    // Missing the @ symbol
    await signUpPage.fillSignUpForm('Invalid Email User', 'invalidemail.com', 'P@ssw0rd123!');
    await signUpPage.clickCreateAccount();
    
    // Might be native HTML5 validation or custom message
   await expect(signUpPage.getAlertMessage("Valid email is required")).toBeVisible();
  });

  test('sign up with Google redirects and triggers expected Google APIs', async ({ page }) => {
    await page.goto('http://localhost:5173/signup');
    
    // Set up Playwright to listen for the specific Google API calls BEFORE we click the button.
    const browserInfoRequestPromise = page.waitForResponse(response => response.url().includes('accounts.google.com/v3/signin/_/AccountsSignInUi/browserinfo')
    );
    const playLogRequestPromise = page.waitForResponse(response => response.url().includes('play.google.com/log')
    );

    // Click on button "Google"
    await page.heal.click(signUpPage.googleSignUpButton, 'Google sign up button');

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

  test('sign up with GitHub redirects to GitHub auth', async ({ page }) => {
    await page.goto('http://localhost:5173/signup');
    
    // Click on button "GitHub"
    await page.heal.click(signUpPage.githubSignUpButton, 'GitHub sign up button');

    // Assert it redirects to GitHub auth page
    await expect(page).toHaveURL(/.*github\.com\/login.*/);
  });
});

