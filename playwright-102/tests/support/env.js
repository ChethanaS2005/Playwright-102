// Central place for everything that is injected from OUTSIDE the code
// (HyperExecute `env:` block, GitHub Actions, or your shell).

const BASE_URL = process.env.BASE_URL || 'https://www.testmuai.com/selenium-playground/';

// "local": launch Chromium on the machine running the test (HyperExecute Linux VM / your laptop)
// "cdp"  : connect to a TestMu AI cloud browser (gives you a Test Session ID, video, network & console logs)
const MODE = (process.env.PW_MODE || 'local').toLowerCase();

const data = {
  // Scenario 1
  message: process.env.TEST_MESSAGE || 'Welcome to TestMu AI',
  // Scenario 2
  sliderTarget: Number(process.env.SLIDER_TARGET || 95),
  // Scenario 3
  form: {
    name: process.env.FORM_NAME || 'Playwright Tester',
    email: process.env.FORM_EMAIL || 'tester@example.com',
    // Comes from a HyperExecute *secret* (see yaml/*.yaml) - never hard-code passwords.
    password: process.env.FORM_PASSWORD || 'Local@Pass123',
    company: process.env.FORM_COMPANY || 'TestMu AI',
    website: process.env.FORM_WEBSITE || 'https://www.testmuai.com',
    country: process.env.FORM_COUNTRY || 'United States',
    city: process.env.FORM_CITY || 'San Francisco',
    address1: process.env.FORM_ADDRESS1 || '1 Sutter Street',
    address2: process.env.FORM_ADDRESS2 || 'Suite 500',
    state: process.env.FORM_STATE || 'California',
    zip: process.env.FORM_ZIP || '94104',
  },
};

module.exports = { BASE_URL, MODE, data };
