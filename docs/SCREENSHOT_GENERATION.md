# Automated Screenshot Generation - Quick Reference

## 🚀 Quick Start

```bash
# Option 1: Use npm script (recommended)
npm run screenshots

# Option 2: Use bash script
./scripts/generate-screenshots.sh

# Option 3: Direct Playwright command
npx playwright test generate-readme-screenshots --project=chromium
```

## 📸 What Gets Generated

### User-Facing Pages (6 screenshots)
✅ Home page (`home.jpeg`)  
✅ Learn modules (`learn.jpeg`)  
✅ Examples catalog (`examples.jpeg`)  
✅ Practice quizzes (`practice.jpeg`)  
✅ Resources library (`resources.jpeg`)  
✅ About page (`about.jpeg`)

### Tools Features (5 screenshots)
✅ Tools overview (`tools.jpeg`)  
✅ Chain builder (`chain-builder.jpeg`)  
✅ Simulation tab (`simulation.jpeg`)  
✅ Grammar editor (`grammar-editor.jpeg`)  
✅ Analysis tab (`analysis.jpeg`)

### Admin Interface (9 screenshots) 🔒
✅ Dashboard (`admin_dashboard.png`)  
✅ Courses list (`admin_courses.png`)  
✅ Course details (`admin_courseDetails.png`)  
✅ Lesson editor (`admin_edit_lession.png`)  
✅ Practice questions list (`admin_practiceQuestions.png`)  
✅ Question editor (`admin_edit_practice_questions.png`)  
✅ Examples management (`admin_examples.png`)  
✅ Examples preview (`admin_examples_preview.png`)  
✅ Identity management (`admin_identity.png`)

**Total: 20 screenshots**

## 🎨 Screenshot Settings

| Setting | User Pages | Admin Pages |
|---------|-----------|-------------|
| Format | JPEG (90%) | PNG |
| Resolution | 1920x1080 | 1920x1080 |
| Scale | 2x Retina | 2x Retina |
| Theme | Dark Mode | Current |
| Full Page | No | Yes |

## 📝 Usage Examples

### Generate All Screenshots
```bash
npm run screenshots
```

### Generate Specific Categories
```bash
# User pages only
npx playwright test generate-readme-screenshots --grep "Additional Page"

# Tools features only
npx playwright test generate-readme-screenshots --grep "README Screenshot"

# Admin pages only (requires auth)
npx playwright test generate-readme-screenshots --grep "Admin Dashboard"
```

### Debug Mode
```bash
# See browser actions
npx playwright test generate-readme-screenshots --headed

# Interactive debugging
npx playwright test generate-readme-screenshots --debug
```

## 🔐 Admin Screenshots

Admin screenshots require authentication. Options:

**Option 1: Manual Login**
```bash
npx playwright test generate-readme-screenshots --headed --debug
# Pause at admin pages and log in manually
```

**Option 2: Skip Admin Tests**
Comment out admin tests in `tests/generate-readme-screenshots.spec.ts`

**Option 3: Add Auth Storage**
Use Playwright's authentication storage (see Playwright docs)

## 📁 File Locations

```
markov-learning-lab/
├── tests/
│   └── generate-readme-screenshots.spec.ts  # Test definitions
├── scripts/
│   └── generate-screenshots.sh              # Helper script
├── public/
│   └── screenshots/
│       ├── README.md                        # Documentation
│       ├── *.jpeg                          # User screenshots
│       └── *.png                           # Admin screenshots
├── package.json                              # npm scripts
└── README.md                                 # Main documentation
```

## 🔧 Customization

Edit `tests/generate-readme-screenshots.spec.ts` to:

```typescript
// Change resolution
test.use({ 
  viewport: { width: 2560, height: 1440 }  // 2K resolution
});

// Change quality
await page.screenshot({
  quality: 95,  // Higher quality
  type: 'png'   // Change format
});

// Add interactions before screenshot
await page.click('button#example');
await page.waitForTimeout(500);
await page.screenshot({ path: 'example.png' });
```

## 🎯 Best Practices

1. **Run after major UI changes**
2. **Verify screenshots visually** before committing
3. **Keep file sizes under 500KB** for fast loading
4. **Use dark mode** for consistency
5. **Wait for animations** to complete
6. **Regenerate regularly** (weekly/monthly)

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| Dev server not found | Start with `npm run dev` first |
| Screenshots missing | Check console for errors |
| Admin pages skip | Authentication required (expected) |
| Low quality images | Increase `quality` or use PNG |
| Wrong viewport | Check `viewport` settings in test |
| Outdated screenshots | Run `npm run screenshots` again |

## 📊 Workflow Integration

### Local Development
```bash
# After UI changes
npm run screenshots
git add public/screenshots/
git commit -m "docs: update screenshots"
```

### CI/CD Pipeline
```yaml
# GitHub Actions example
- name: Generate Screenshots
  run: |
    npm run dev &
    sleep 5
    npm run screenshots
```

### Pre-commit Hook
```bash
# .husky/pre-commit
#!/bin/sh
npm run screenshots
git add public/screenshots/
```

## 🔗 Related Files

- [Screenshot Generation Test](../tests/generate-readme-screenshots.spec.ts)
- [Screenshot Directory README](../public/screenshots/README.md)
- [Main Testing Guide](../tests/README.md)
- [Main README](../README.md)

## 📚 Learn More

- [Playwright Screenshots](https://playwright.dev/docs/screenshots)
- [Playwright Best Practices](https://playwright.dev/docs/best-practices)
- [Visual Testing Guide](https://playwright.dev/docs/test-snapshots)

---

**Made with ❤️ for Markov Learning Lab**
