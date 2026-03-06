import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Automated Screenshot Generation for README.md
 * 
 * This test suite automatically generates high-quality screenshots
 * for documentation purposes. Screenshots are saved directly to
 * public/screenshots/ and referenced in README.md.
 * 
 * Run with: npx playwright test generate-readme-screenshots --project=chromium
 */

const SCREENSHOTS_DIR = path.join(process.cwd(), 'public', 'screenshots');

// Ensure screenshots directory exists
if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
}

test.describe('README Screenshot Generation', () => {
  // Use desktop viewport for clear, high-quality screenshots
  test.use({ 
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 2, // Retina display for crisp images
  });

  test.beforeEach(async ({ page }) => {
    // Set dark theme for consistency (looks better in docs)
    await page.goto('/');
    await page.evaluate(() => document.documentElement.classList.add('dark'));
    await page.waitForTimeout(300);
  });

  test('capture tools overview page', async ({ page }) => {
    await page.goto('/tools');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000); // Wait for any animations
    
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'tools.jpeg'),
      fullPage: false,
      type: 'jpeg',
      quality: 90,
    });
  });

  test('capture chain builder tab', async ({ page }) => {
    await page.goto('/tools');
    await page.waitForLoadState('networkidle');
    
    // Create a sample chain to showcase the builder
    await page.waitForTimeout(1000);
    
    // Click on canvas to add a few nodes (if possible)
    const canvas = page.locator('canvas').first();
    if (await canvas.isVisible()) {
      // Add some nodes at specific positions
      await canvas.click({ position: { x: 400, y: 300 } });
      await page.waitForTimeout(200);
      await canvas.click({ position: { x: 700, y: 300 } });
      await page.waitForTimeout(200);
      await canvas.click({ position: { x: 550, y: 500 } });
      await page.waitForTimeout(500);
    }
    
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'chain-builder.jpeg'),
      fullPage: false,
      type: 'jpeg',
      quality: 90,
    });
  });

  test('capture simulation tab', async ({ page }) => {
    await page.goto('/tools');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    
    // Switch to Simulate tab
    const simulateTab = page.getByRole('tab', { name: /simulate/i });
    if (await simulateTab.isVisible()) {
      await simulateTab.click();
      await page.waitForTimeout(500);
    }
    
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'simulation.jpeg'),
      fullPage: false,
      type: 'jpeg',
      quality: 90,
    });
  });

  test('capture grammar editor tab', async ({ page }) => {
    await page.goto('/tools');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    
    // Switch to Grammar tab
    const grammarTab = page.getByRole('tab', { name: /grammar/i });
    if (await grammarTab.isVisible()) {
      await grammarTab.click();
      await page.waitForTimeout(500);
      
      // Try to load an example grammar if there's a dropdown
      const exampleSelect = page.locator('select').first();
      if (await exampleSelect.isVisible()) {
        await exampleSelect.selectOption({ index: 1 });
        await page.waitForTimeout(300);
      }
    }
    
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'grammar-editor.jpeg'),
      fullPage: false,
      type: 'jpeg',
      quality: 90,
    });
  });

  test('capture analysis tab', async ({ page }) => {
    await page.goto('/tools');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    
    // Switch to Analyze tab
    const analyzeTab = page.getByRole('tab', { name: /analyze/i });
    if (await analyzeTab.isVisible()) {
      await analyzeTab.click();
      await page.waitForTimeout(500);
    }
    
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'analysis.jpeg'),
      fullPage: false,
      type: 'jpeg',
      quality: 90,
    });
  });
});

test.describe('Admin Dashboard Screenshots', () => {
  test.use({ 
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 2,
  });

  // Note: These tests require admin authentication
  // You may need to modify them to handle login flow

  test('capture admin dashboard', async ({ page }) => {
    await page.goto('/admin');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    
    // Check if we need to login
    const loginButton = page.getByRole('button', { name: /sign in/i });
    if (await loginButton.isVisible()) {
      console.log('⚠️  Admin login required - skipping dashboard screenshot');
      test.skip();
      return;
    }
    
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'admin_dashboard.png'),
      fullPage: true,
      type: 'png',
    });
  });

  test('capture admin courses page', async ({ page }) => {
    await page.goto('/admin/courses');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    
    const loginButton = page.getByRole('button', { name: /sign in/i });
    if (await loginButton.isVisible()) {
      console.log('⚠️  Admin login required - skipping courses screenshot');
      test.skip();
      return;
    }
    
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'admin_courses.png'),
      fullPage: true,
      type: 'png',
    });
  });

  test('capture admin course details', async ({ page }) => {
    await page.goto('/admin/courses');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    
    const loginButton = page.getByRole('button', { name: /sign in/i });
    if (await loginButton.isVisible()) {
      console.log('⚠️  Admin login required - skipping course details screenshot');
      test.skip();
      return;
    }
    
    // Click on first course if available
    const firstCourse = page.locator('[data-testid="course-item"]').first();
    if (await firstCourse.isVisible()) {
      await firstCourse.click();
      await page.waitForTimeout(500);
    }
    
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'admin_courseDetails.png'),
      fullPage: true,
      type: 'png',
    });
  });

  test('capture admin lesson editor', async ({ page }) => {
    await page.goto('/admin/courses');
    await page.waitForLoadState('networkidle');
    
    const loginButton = page.getByRole('button', { name: /sign in/i });
    if (await loginButton.isVisible()) {
      console.log('⚠️  Admin login required - skipping lesson editor screenshot');
      test.skip();
      return;
    }
    
    // Try to navigate to a lesson editor
    const editButton = page.getByRole('button', { name: /edit lesson/i }).first();
    if (await editButton.isVisible()) {
      await editButton.click();
      await page.waitForTimeout(1000);
      
      await page.screenshot({
        path: path.join(SCREENSHOTS_DIR, 'admin_edit_lession.png'),
        fullPage: true,
        type: 'png',
      });
    }
  });

  test('capture admin practice questions', async ({ page }) => {
    await page.goto('/admin/practice-questions');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    
    const loginButton = page.getByRole('button', { name: /sign in/i });
    if (await loginButton.isVisible()) {
      console.log('⚠️  Admin login required - skipping practice questions screenshot');
      test.skip();
      return;
    }
    
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'admin_practiceQuestions.png'),
      fullPage: true,
      type: 'png',
    });
  });

  test('capture admin edit practice questions', async ({ page }) => {
    await page.goto('/admin/practice-questions');
    await page.waitForLoadState('networkidle');
    
    const loginButton = page.getByRole('button', { name: /sign in/i });
    if (await loginButton.isVisible()) {
      console.log('⚠️  Admin login required - skipping edit questions screenshot');
      test.skip();
      return;
    }
    
    // Click edit button if available
    const editButton = page.getByRole('button', { name: /edit/i }).first();
    if (await editButton.isVisible()) {
      await editButton.click();
      await page.waitForTimeout(1000);
      
      await page.screenshot({
        path: path.join(SCREENSHOTS_DIR, 'admin_edit_practice_questions.png'),
        fullPage: true,
        type: 'png',
      });
    }
  });

  test('capture admin examples page', async ({ page }) => {
    await page.goto('/admin/examples');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    
    const loginButton = page.getByRole('button', { name: /sign in/i });
    if (await loginButton.isVisible()) {
      console.log('⚠️  Admin login required - skipping examples screenshot');
      test.skip();
      return;
    }
    
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'admin_examples.png'),
      fullPage: true,
      type: 'png',
    });
  });

  test('capture admin examples preview', async ({ page }) => {
    await page.goto('/admin/preview');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    
    const loginButton = page.getByRole('button', { name: /sign in/i });
    if (await loginButton.isVisible()) {
      console.log('⚠️  Admin login required - skipping preview screenshot');
      test.skip();
      return;
    }
    
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'admin_examples_preview.png'),
      fullPage: true,
      type: 'png',
    });
  });

  test('capture admin identity page', async ({ page }) => {
    await page.goto('/admin/identity');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    
    const loginButton = page.getByRole('button', { name: /sign in/i });
    if (await loginButton.isVisible()) {
      console.log('⚠️  Admin login required - skipping identity screenshot');
      test.skip();
      return;
    }
    
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'admin_identity.png'),
      fullPage: true,
      type: 'png',
    });
  });
});

test.describe('Additional Page Screenshots', () => {
  test.use({ 
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 2,
  });

  test('capture learn page', async ({ page }) => {
    await page.goto('/learn');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'learn.jpeg'),
      fullPage: false,
      type: 'jpeg',
      quality: 90,
    });
  });

  test('capture examples page', async ({ page }) => {
    await page.goto('/examples');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'examples.jpeg'),
      fullPage: false,
      type: 'jpeg',
      quality: 90,
    });
  });

  test('capture practice page', async ({ page }) => {
    await page.goto('/practice');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'practice.jpeg'),
      fullPage: false,
      type: 'jpeg',
      quality: 90,
    });
  });

  test('capture resources page', async ({ page }) => {
    await page.goto('/resources');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'resources.jpeg'),
      fullPage: false,
      type: 'jpeg',
      quality: 90,
    });
  });

  test('capture about page', async ({ page }) => {
    await page.goto('/about');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'about.jpeg'),
      fullPage: false,
      type: 'jpeg',
      quality: 90,
    });
  });

  test('capture home page', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);
    
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'home.jpeg'),
      fullPage: false,
      type: 'jpeg',
      quality: 90,
    });
  });
});
