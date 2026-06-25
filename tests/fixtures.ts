import { test as base } from '@playwright/test';
import { createHealingFixture, HealPage } from 'healwright';

// This creates a "Healed" version of the test runner by extending Playwright
export const test = base.extend<{ page: HealPage }>(createHealingFixture());
export { expect } from '@playwright/test';
