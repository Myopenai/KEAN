# 🧪 KEAN Spaceship – Testing Setup Guide

**Goal:** ≥80% Code Coverage | P0 Bug Detection | E2E Critical Flows

---

## 📋 Testing Strategy

### Test Pyramid

```
         /\
        /  \  E2E Tests (10%)
       /____\  
      /      \  Integration Tests (30%)
     /________\ 
    /          \  Unit Tests (60%)
   /____________\
```

**Coverage Targets:**
- **Unit Tests:** ≥70%
- **Integration Tests:** Critical API flows
- **E2E Tests:** 10 key user journeys

---

## 🎯 Phase A: Frontend Testing (Tage 1-7)

### Setup Jest + React Testing Library

```bash
# Install dependencies
npm install --save-dev \
  jest \
  @testing-library/react \
  @testing-library/jest-dom \
  @testing-library/user-event \
  jest-environment-jsdom \
  @types/jest

# Create config
npx jest --init
```

**jest.config.js:**
```javascript
module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
  },
  collectCoverageFrom: [
    'components/**/*.{ts,tsx}',
    'lib/**/*.{ts,tsx}',
    '!**/*.d.ts',
    '!**/node_modules/**',
  ],
  coverageThresholds: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70,
    },
  },
};
```

**jest.setup.js:**
```javascript
import '@testing-library/jest-dom';
```

---

### Unit Tests Examples

**File:** `__tests__/components/EnhancedSearch.test.tsx`

```typescript
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import EnhancedSearch from '@/components/EnhancedSearch';

describe('EnhancedSearch', () => {
  it('opens search modal on "/" keypress', () => {
    render(<EnhancedSearch lang="de" />);
    
    fireEvent.keyDown(window, { key: '/' });
    
    expect(screen.getByPlaceholderText(/durchsuchen/i)).toBeInTheDocument();
  });

  it('filters results by stakeholder', async () => {
    render(<EnhancedSearch lang="de" />);
    
    // Open modal
    const searchButton = screen.getByRole('button');
    fireEvent.click(searchButton);
    
    // Type query
    const input = screen.getByPlaceholderText(/durchsuchen/i);
    fireEvent.change(input, { target: { value: 'cleantech' } });
    
    // Wait for results
    await waitFor(() => {
      expect(screen.getByText(/EcoTech/i)).toBeInTheDocument();
    });
    
    // Filter by stakeholder
    const businessFilter = screen.getByText(/Unternehmen/i);
    fireEvent.click(businessFilter);
    
    // Check filtered results
    expect(screen.queryByText(/Bürgerdialog/i)).not.toBeInTheDocument();
  });

  it('closes on Escape key', () => {
    render(<EnhancedSearch lang="de" />);
    
    // Open
    fireEvent.keyDown(window, { key: '/' });
    expect(screen.getByPlaceholderText(/durchsuchen/i)).toBeInTheDocument();
    
    // Close
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByPlaceholderText(/durchsuchen/i)).not.toBeInTheDocument();
  });
});
```

**File:** `__tests__/lib/utils.test.ts`

```typescript
import { formatCurrency, formatDate, calculateDistance } from '@/lib/utils';

describe('Utility functions', () => {
  describe('formatCurrency', () => {
    it('formats EUR correctly for DE', () => {
      expect(formatCurrency(1234.56, 'EUR', 'de')).toBe('1.234,56 €');
    });

    it('formats EUR correctly for NL', () => {
      expect(formatCurrency(1234.56, 'EUR', 'nl')).toBe('€ 1.234,56');
    });
  });

  describe('calculateDistance', () => {
    it('calculates distance between Kleve and Nijmegen', () => {
      const kleve = { lat: 51.7893, lon: 6.1381 };
      const nijmegen = { lat: 51.8126, lon: 5.8372 };
      
      const distance = calculateDistance(kleve, nijmegen);
      
      expect(distance).toBeCloseTo(22.5, 1); // ~22.5 km
    });
  });
});
```

---

### E2E Tests (Playwright)

```bash
# Install Playwright
npm install --save-dev @playwright/test
npx playwright install
```

**playwright.config.ts:**
```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'mobile',
      use: { ...devices['iPhone 13'] },
    },
  ],

  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
});
```

**File:** `e2e/critical-flows.spec.ts`

```typescript
import { test, expect } from '@playwright/test';

test.describe('Critical User Flows', () => {
  test('User can search for companies', async ({ page }) => {
    await page.goto('/');
    
    // Open search
    await page.keyboard.press('/');
    
    // Type query
    await page.fill('input[placeholder*="durchsuchen"]', 'cleantech');
    
    // Check results
    await expect(page.locator('text=EcoTech')).toBeVisible();
    
    // Click result
    await page.click('text=EcoTech');
    
    // Check details page
    await expect(page.locator('h1')).toContainText('EcoTech');
  });

  test('Vendor can register and login', async ({ page }) => {
    await page.goto('/auth/register');
    
    // Fill registration form
    await page.fill('input[name="entrepreneur_id"]', 'TEST' + Date.now());
    await page.fill('input[name="email"]', `test${Date.now()}@example.com`);
    await page.fill('input[name="password"]', 'SecurePass123!');
    await page.fill('input[name="company_name"]', 'Test GmbH');
    
    // Submit
    await page.click('button[type="submit"]');
    
    // Check success
    await expect(page.locator('text=/registriert|registered/i')).toBeVisible();
    
    // Login
    await page.goto('/auth/login');
    await page.fill('input[name="username"]', 'TEST' + Date.now());
    await page.fill('input[name="password"]', 'SecurePass123!');
    await page.click('button[type="submit"]');
    
    // Check dashboard
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test('User can view events calendar', async ({ page }) => {
    await page.goto('/');
    
    // Navigate to events
    await page.click('text=Events');
    
    // Check calendar visible
    await expect(page.locator('[data-testid="event-calendar"]')).toBeVisible();
    
    // Filter by stakeholder
    await page.click('button:has-text("Unternehmen")');
    
    // Check filtered results
    await expect(page.locator('text=/Netzwerktreffen/i')).toBeVisible();
    
    // Download iCal
    const downloadPromise = page.waitForEvent('download');
    await page.click('button:has-text("iCal")');
    const download = await downloadPromise;
    
    expect(download.suggestedFilename()).toMatch(/kean.*\.ics/);
  });

  test('Livefeed WebSocket connection', async ({ page }) => {
    await page.goto('/livefeed');
    
    // Start livefeed
    await page.click('button:has-text("Start")');
    
    // Wait for WebSocket connection
    await page.waitForSelector('text=/Verbunden|Connected/i');
    
    // Wait for first message
    await page.waitForSelector('[data-testid="livefeed-message"]', {
      timeout: 35000 // Demo messages every 10-30s
    });
    
    // Check message appeared
    const messages = page.locator('[data-testid="livefeed-message"]');
    await expect(messages.first()).toBeVisible();
  });
});
```

**Run E2E:**
```bash
npx playwright test
npx playwright test --ui  # Interactive mode
npx playwright show-report  # View HTML report
```

---

## 🐍 Phase B: Backend Testing (Tage 8-14)

### Setup Pytest

```bash
# Install
pip install pytest pytest-asyncio pytest-cov httpx

# Create structure
mkdir -p tests/{unit,integration,e2e}
touch tests/__init__.py
```

**pytest.ini:**
```ini
[pytest]
testpaths = tests
python_files = test_*.py
python_classes = Test*
python_functions = test_*
asyncio_mode = auto
markers =
    unit: Unit tests
    integration: Integration tests
    e2e: End-to-end tests
    slow: Slow tests (> 1s)
```

---

### Unit Tests Examples

**File:** `tests/unit/test_auth.py`

```python
import pytest
from api.routers.auth import hash_password, verify_password, create_jwt_token

def test_password_hashing():
    """Test password hashing & verification"""
    password = "SecurePass123!"
    
    hashed = hash_password(password)
    
    assert hashed != password
    assert verify_password(password, hashed) == True
    assert verify_password("WrongPass", hashed) == False

def test_jwt_token_creation():
    """Test JWT token generation"""
    user_id = "test-user-uuid"
    
    token = create_jwt_token(user_id)
    
    assert isinstance(token, str)
    assert len(token) > 50
    assert token.count('.') == 2  # JWT format: header.payload.signature

@pytest.mark.asyncio
async def test_register_user_success():
    """Test successful user registration"""
    from api.routers.auth import register_user
    
    user_data = {
        "entrepreneur_id": "TEST12345",
        "email": "test@example.com",
        "password": "SecurePass123!",
        "company_name": "Test GmbH"
    }
    
    result = await register_user(user_data)
    
    assert result["email"] == "test@example.com"
    assert "password" not in result  # Never return password
    assert "id" in result

@pytest.mark.asyncio
async def test_register_duplicate_email_fails():
    """Test duplicate email rejection"""
    from api.routers.auth import register_user
    
    user_data = {
        "entrepreneur_id": "TEST12345",
        "email": "duplicate@example.com",
        "password": "SecurePass123!",
        "company_name": "Test GmbH"
    }
    
    # First registration succeeds
    await register_user(user_data)
    
    # Second fails
    with pytest.raises(Exception) as exc:
        await register_user(user_data)
    
    assert "already exists" in str(exc.value).lower()
```

---

### Integration Tests

**File:** `tests/integration/test_api_companies.py`

```python
import pytest
from httpx import AsyncClient
from api.main import app

@pytest.mark.asyncio
async def test_get_companies():
    """Test GET /companies endpoint"""
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.get("/companies?limit=10")
    
    assert response.status_code == 200
    data = response.json()
    
    assert "total" in data
    assert "items" in data
    assert isinstance(data["items"], list)
    assert len(data["items"]) <= 10

@pytest.mark.asyncio
async def test_search_companies():
    """Test POST /companies/search with filters"""
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.post("/companies/search", json={
            "query": "cleantech",
            "filters": {
                "country": ["DE"],
                "verified_only": True
            },
            "limit": 20
        })
    
    assert response.status_code == 200
    data = response.json()
    
    # Check all results are from DE
    for company in data["items"]:
        assert company["country"] == "DE"

@pytest.mark.asyncio
async def test_rate_limiting():
    """Test rate limiting on auth endpoint"""
    async with AsyncClient(app=app, base_url="http://test") as client:
        # Make 6 requests (limit is 5/min)
        responses = []
        for i in range(6):
            response = await client.post("/auth/token", data={
                "username": "test",
                "password": "wrong"
            })
            responses.append(response)
        
        # Last request should be rate-limited
        assert responses[-1].status_code == 429
        assert "retry_after" in responses[-1].json()
```

---

### Database Tests (with Fixtures)

**File:** `tests/conftest.py`

```python
import pytest
import asyncio
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from api.database import Base

# Test database URL
TEST_DATABASE_URL = "postgresql://kean_test:test@localhost:5432/kean_test"

@pytest.fixture(scope="session")
def event_loop():
    """Create event loop for async tests"""
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()

@pytest.fixture(scope="function")
async def db_session():
    """Create test database session"""
    engine = create_engine(TEST_DATABASE_URL)
    
    # Create tables
    Base.metadata.create_all(engine)
    
    Session = sessionmaker(bind=engine)
    session = Session()
    
    yield session
    
    # Cleanup
    session.rollback()
    session.close()
    Base.metadata.drop_all(engine)

@pytest.fixture
async def test_company(db_session):
    """Create test company"""
    from api.models import Company
    
    company = Company(
        name="Test GmbH",
        sector="Cleantech",
        location="Kleve",
        country="DE",
        lat=51.7893,
        lon=6.1381
    )
    
    db_session.add(company)
    db_session.commit()
    
    return company
```

**Usage:**
```python
@pytest.mark.asyncio
async def test_company_creation(db_session, test_company):
    """Test company can be created and queried"""
    from api.models import Company
    
    company = db_session.query(Company).filter_by(name="Test GmbH").first()
    
    assert company is not None
    assert company.sector == "Cleantech"
    assert company.country == "DE"
```

---

## 🌐 Phase C: E2E Tests Critical Flows (Tage 15-21)

### 10 Critical User Journeys

**File:** `e2e/journeys.spec.ts`

```typescript
import { test, expect } from '@playwright/test';

// 1. Vendor Registration → 2FA Setup → Product Upload
test('Vendor onboarding flow', async ({ page }) => {
  // Register
  await page.goto('/auth/register');
  await page.fill('[name="entrepreneur_id"]', 'E2E' + Date.now());
  await page.fill('[name="email"]', `e2e${Date.now()}@example.com`);
  await page.fill('[name="password"]', 'E2ETest123!');
  await page.fill('[name="company_name"]', 'E2E Test GmbH');
  await page.click('button[type="submit"]');
  
  // Check redirect to dashboard
  await expect(page).toHaveURL(/\/dashboard/);
  
  // Setup 2FA
  await page.click('text=/2FA einrichten/i');
  const qrCode = await page.locator('[data-testid="qr-code"]');
  await expect(qrCode).toBeVisible();
  
  // Skip 2FA for test (or use test TOTP)
  await page.click('text=/Später/i');
  
  // Upload product
  await page.goto('/vendor/products/new');
  await page.fill('[name="name"]', 'Test Product');
  await page.fill('[name="price"]', '99.90');
  await page.click('button[type="submit"]');
  
  await expect(page.locator('text=/erfolgreich|success/i')).toBeVisible();
});

// 2. Citizen Search → Event View → iCal Export
test('Citizen event discovery flow', async ({ page }) => {
  await page.goto('/');
  
  // Search
  await page.keyboard.press('/');
  await page.fill('input[placeholder*="durchsuchen"]', 'networking');
  await page.click('text=/Netzwerktreffen/i');
  
  // Event details
  await expect(page.locator('h1')).toContainText('Netzwerktreffen');
  
  // Navigate to calendar
  await page.click('text=/Alle Events/i');
  
  // Download iCal
  const downloadPromise = page.waitForEvent('download');
  await page.click('button:has-text("iCal")');
  const download = await downloadPromise;
  
  expect(download.suggestedFilename()).toMatch(/\.ics$/);
});

// 3. Business Matchmaking → Contact Request
test('Business partner matching flow', async ({ page }) => {
  await page.goto('/business');
  
  // Filter by sector
  await page.click('text=Cleantech');
  
  // View company
  await page.click('text=/EcoTech/i');
  
  // Contact button
  await page.click('button:has-text("Kontakt aufnehmen")');
  
  // Fill contact form
  await page.fill('[name="message"]', 'Interested in partnership');
  await page.click('button[type="submit"]');
  
  await expect(page.locator('text=/gesendet|sent/i')).toBeVisible();
});

// 4. Funding Search → Application
test('Funding discovery flow', async ({ page }) => {
  await page.goto('/funding');
  
  // Filter by quadrant
  await page.click('button:has-text("Energie")');
  
  // View program
  await page.click('text=/Interreg/i');
  
  // External link
  const [newPage] = await Promise.all([
    page.waitForEvent('popup'),
    page.click('text=/Mehr erfahren/i')
  ]);
  
  expect(newPage.url()).toContain('deutschland-nederland.eu');
});

// 5. Admin Upload Companies CSV
test('Admin bulk upload flow', async ({ page, context }) => {
  // Login as admin
  await page.goto('/auth/login');
  await page.fill('[name="username"]', 'admin');
  await page.fill('[name="password"]', process.env.ADMIN_PASSWORD || 'admin123');
  await page.click('button[type="submit"]');
  
  // Navigate to upload
  await page.goto('/admin/upload');
  
  // Download template
  const downloadPromise = page.waitForEvent('download');
  await page.click('button:has-text("Template laden")');
  await downloadPromise;
  
  // Upload CSV (use fixture)
  const fileInput = await page.locator('input[type="file"]');
  await fileInput.setInputFiles('./e2e/fixtures/companies.csv');
  
  await page.click('button:has-text("Hochladen")');
  
  // Check success
  await expect(page.locator('text=/erfolgreich|success/i')).toBeVisible();
});

// 6. Payment Flow (Stripe)
test('Vendor subscription checkout', async ({ page }) => {
  // Login
  await page.goto('/auth/login');
  await page.fill('[name="username"]', 'testvendor');
  await page.fill('[name="password"]', 'Test123!');
  await page.click('button[type="submit"]');
  
  // Navigate to subscription
  await page.goto('/vendor/subscription');
  
  // Select plan
  await page.click('button:has-text("Vendor Pro")');
  
  // Checkout (redirects to Stripe)
  await page.click('button:has-text("Jetzt upgraden")');
  
  // Check Stripe checkout page
  await expect(page).toHaveURL(/checkout\.stripe\.com/);
});

// 7. Accessibility: Keyboard Navigation
test('Keyboard navigation works', async ({ page }) => {
  await page.goto('/');
  
  // Tab through elements
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  
  // Open search with shortcut
  await page.keyboard.press('/');
  await expect(page.locator('input[placeholder*="durchsuchen"]')).toBeFocused();
  
  // Close with Escape
  await page.keyboard.press('Escape');
  await expect(page.locator('input[placeholder*="durchsuchen"]')).not.toBeVisible();
});

// 8. Mobile Responsive
test('Mobile navigation works', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 }); // iPhone
  await page.goto('/');
  
  // Open mobile menu
  await page.click('button:has-text("Menü")');
  
  // Navigate
  await page.click('text=Portale');
  
  await expect(page).toHaveURL(/portale/);
});

// 9. Multi-Language
test('Language switching works', async ({ page }) => {
  await page.goto('/');
  
  // Default is DE
  await expect(page.locator('text=/Gemeinsam über Grenzen/i')).toBeVisible();
  
  // Switch to NL
  await page.click('button:has-text("NL")');
  
  await expect(page.locator('text=/Samen over grenzen/i')).toBeVisible();
});

// 10. Geo Clustering
test('Nearest companies feature', async ({ page }) => {
  await page.goto('/geo');
  
  // Enter location
  await page.fill('[name="lat"]', '51.85');
  await page.fill('[name="lon"]', '6.15');
  await page.fill('[name="radius"]', '10');
  
  await page.click('button:has-text("Suchen")');
  
  // Check results with distance
  await expect(page.locator('text=/km/i').first()).toBeVisible();
});
```

---

## 🎯 Coverage Goals & Quality Gates

### Package.json Scripts

```json
{
  "scripts": {
    "test": "npm run test:unit && npm run test:e2e",
    "test:unit": "jest --coverage",
    "test:unit:watch": "jest --watch",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:a11y": "playwright test tests/accessibility",
    "test:coverage": "jest --coverage --coverageReporters=html",
    "test:ci": "jest --ci --coverage --maxWorkers=2"
  }
}
```

### Quality Gates (CI/CD)

```yaml
# In .github/workflows/ci.yml (already created)

# Quality Gate: Coverage
- name: Check coverage threshold
  run: |
    coverage=$(cat coverage/coverage-summary.json | jq '.total.lines.pct')
    if (( $(echo "$coverage < 80" | bc -l) )); then
      echo "❌ Coverage $coverage% < 80%"
      exit 1
    fi
    echo "✅ Coverage $coverage% ≥ 80%"

# Quality Gate: E2E pass rate
- name: Check E2E pass rate
  run: |
    npx playwright test --reporter=json > e2e-results.json
    pass_rate=$(cat e2e-results.json | jq '.stats.expected / .stats.total * 100')
    if (( $(echo "$pass_rate < 95" | bc -l) )); then
      echo "❌ E2E pass rate $pass_rate% < 95%"
      exit 1
    fi
    echo "✅ E2E pass rate $pass_rate% ≥ 95%"
```

---

## 🔍 Accessibility Testing

### axe-core Integration

```bash
npm install --save-dev @axe-core/playwright
```

**File:** `e2e/accessibility.spec.ts`

```typescript
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Accessibility (WCAG 2.1 AA)', () => {
  test('Homepage has no accessibility violations', async ({ page }) => {
    await page.goto('/');
    
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    
    expect(results.violations).toEqual([]);
  });

  test('Search modal is keyboard accessible', async ({ page }) => {
    await page.goto('/');
    
    // Open search
    await page.keyboard.press('/');
    
    const results = await new AxeBuilder({ page })
      .include('[role="dialog"]')
      .analyze();
    
    expect(results.violations).toEqual([]);
  });

  test('Forms have proper labels', async ({ page }) => {
    await page.goto('/auth/register');
    
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a'])
      .analyze();
    
    expect(results.violations).toEqual([]);
  });
});
```

---

## 📊 Test Reporting

### HTML Coverage Report

```bash
npm run test:coverage
open coverage/index.html
```

### Playwright HTML Report

```bash
npx playwright test
npx playwright show-report
```

### CI/CD Integration

```yaml
# Upload coverage to Codecov
- uses: codecov/codecov-action@v3
  with:
    files: ./coverage/lcov.info
    flags: frontend
    fail_ci_if_error: true

# Upload Playwright artifacts
- uses: actions/upload-artifact@v3
  if: always()
  with:
    name: playwright-report
    path: playwright-report/
```

---

## 🎯 Implementation Timeline

### Week 1: Foundation
- [ ] Setup Jest + React Testing Library
- [ ] Setup Pytest + httpx
- [ ] Create conftest.py with fixtures
- [ ] Write first 10 unit tests (FE + BE)

### Week 2: Unit Coverage
- [ ] Unit tests for auth module (≥80%)
- [ ] Unit tests for companies module (≥80%)
- [ ] Unit tests for events module (≥80%)
- [ ] Reach 60% overall coverage

### Week 3: Integration & E2E
- [ ] Setup Playwright
- [ ] Integration tests for API
- [ ] E2E tests for 10 critical flows
- [ ] Accessibility tests (axe)

### Week 4: Quality Gates
- [ ] CI/CD integration
- [ ] Coverage thresholds enforced
- [ ] E2E tests in CI
- [ ] Reach 80% overall coverage

---

## 🚀 Quick Start

### Run All Tests

```bash
# Frontend
npm run test

# Backend
pytest tests/ -v

# E2E
npx playwright test

# Accessibility
npm run test:a11y

# All with coverage
npm run test:coverage && pytest tests/ --cov=api --cov-report=html
```

### Watch Mode (Development)

```bash
# Frontend (auto-rerun on file change)
npm run test:unit:watch

# Backend
pytest tests/ --watch

# E2E (UI mode)
npx playwright test --ui
```

---

## 📚 Resources

- **Jest Docs:** https://jestjs.io/docs/getting-started
- **React Testing Library:** https://testing-library.com/react
- **Playwright:** https://playwright.dev/
- **Pytest:** https://docs.pytest.org/
- **axe-core:** https://github.com/dequelabs/axe-core

---

**Target:** 80% Coverage by Week 4  
**Enforcement:** CI/CD Quality Gates  
**Review:** Weekly test coverage reports

