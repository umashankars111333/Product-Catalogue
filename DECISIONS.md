# Decisions and Assumptions

## Assumptions Made

### 1. "Top Rated" Definition
**Assumption**: "Top rated" means highest `rating.rate` from Fake Store API.
**Rationale**: The API provides `rating.rate` (1-5) and `rating.count`. Using `rate` as primary sort with `count` as tiebreaker would be ideal, but for simplicity we sort by `rate` descending only.

### 2. Enquiry Form "Email" Simulation
**Assumption**: A console log simulating an email is sufficient for the PoC.
**Rationale**: The requirement says "send an email" but no email service credentials provided. The backend logs a formatted email to console with all enquiry details, product info, and timestamp. In production, this would integrate with SES, SendGrid, or similar.

### 3. Category Names vs Slugs
**Assumption**: Fake Store API categories are lowercase with spaces (`men's clothing`), frontend displays capitalized (`Men's Clothing`), URLs use original names (URL-encoded).
**Rationale**: The API returns lowercase names. We transform for display (capitalize) and use original names in route params to avoid slug↔name mapping complexity. Backend converts to lowercase before calling Fake Store API.

### 4. Search Scope
**Assumption**: Search covers product title, description, and category.
**Rationale**: The requirement says "search" without specifying fields. We search all three text fields for best UX.

### 5. Pagination Default
**Assumption**: 20 products per page.
**Rationale**: Fake Store API returns ~20 products total. 20/page shows all on one page for most categories, but pagination UI exists for scalability.

### 6. No Authentication
**Assumption**: Public catalogue, no auth required for browsing or enquiries.
**Rationale**: Requirement doesn't mention auth. Enquiry form captures name/email for follow-up.

### 7. Fake Store API as Source of Truth
**Assumption**: No local database; backend proxies Fake Store API on every request.
**Rationale**: Requirement says "backend must proxy Fake Store API (no direct client calls)". Caching could be added but adds complexity for PoC.

## Requirements Dropped or Simplified

### 1. AWS Bedrock Integration
**Original**: Use AWS Bedrock for AI features
**Actual**: Not implemented
**Reason**: The actual challenge PDF specified Fake Store API, not Bedrock. The initial brief was misleading.

### 2. Database (Prisma/PostgreSQL)
**Original**: Prisma ORM with PostgreSQL
**Actual**: In-memory enquiry store only
**Reason**: No persistent data needed for products (proxied from Fake Store). Enquiries logged to console. Database adds infrastructure overhead for PoC.

### 3. Docker Multi-stage Builds
**Original**: Full Docker setup
**Actual**: Basic Dockerfiles created but not tested
**Reason**: Focus on core functionality. Dockerfiles exist for both frontend/backend but `docker-compose.yml` needs review for production.

### 4. Comprehensive Test Suite
**Original**: Full test coverage
**Actual**: Basic unit tests for critical paths
**Reason**: Time constraint. Tests cover:
- Backend: Controller validation, service error handling
- Frontend: Store actions, component rendering

### 5. Error Boundaries / Loading States
**Partial**: Basic loading skeletons and error messages
**Dropped**: React error boundaries, retry logic, offline support
**Reason**: Nice-to-have for PoC, not required by acceptance criteria.

### 6. Accessibility (a11y)
**Partial**: Semantic HTML, ARIA labels on key elements
**Dropped**: Full WCAG audit, keyboard navigation testing, screen reader testing
**Reason**: Basic a11y implemented but not comprehensive.

## Design for Growth Beyond PoC

### 1. Clear Layer Separation
```
frontend/
  services/api.ts        → API layer (swap for GraphQL/tRPC)
  stores/product.store.ts → State management (swap for Redux/Query)
  pages/                 → Route components (thin, composable)

backend/
  routes/                → HTTP layer
  controllers/           → Request/response handling
  services/              → Business logic (swap Fake Store for DB)
  types/                 → Shared contracts
```
Each layer has single responsibility. Swapping Fake Store for a real database only touches `services/fakestore.service.ts`.

### 2. API Versioning
All routes under `/api/v1/` - enables future versions without breaking clients.

### 3. TypeScript Shared Types
Backend types in `backend/src/types/product.ts`, frontend imports equivalent types from `frontend/src/types/product.ts`. Could be extracted to a shared package for true type safety across boundary.

### 4. Configuration-Driven
Backend uses `config/index.ts` for all env vars. Easy to add feature flags, rate limiting, caching configs.

### 5. Enquiry Service Interface
`enquiry.service.ts` has clean interface (`submitEnquiry`, `getEnquiries`). Swap console logger for email service (SES, SendGrid) or database without changing controller.

### 6. Fake Store Service Abstraction
`fakestore.service.ts` encapsulates all external API calls. To add caching: wrap methods with Redis. To switch to internal DB: implement same interface with Prisma.

## What Would I Do With Another Day

### Priority 1: Testing & Reliability
- [ ] E2E tests with Playwright (critical user flows: home→category→product→enquiry)
- [ ] Backend integration tests with testcontainers (real HTTP calls)
- [ ] Frontend component tests with React Testing Library
- [ ] Add error boundaries and retry logic for API calls

### Priority 2: Production Hardening
- [ ] Request validation middleware (already have Zod in controllers, extend to all routes)
- [ ] Rate limiting on enquiry endpoint (prevent spam)
- [ ] Caching layer for Fake Store API (Redis, 5-min TTL on products/categories)
- [ ] Structured logging (pino/winston) with correlation IDs
- [ ] Health check endpoint (`/health`) for load balancer

### Priority 3: UX Polish
- [ ] Image optimization (lazy load, blur placeholder, WebP)
- [ ] Debounced search (300ms)
- [ ] Infinite scroll option alongside pagination
- [ ] Product image gallery on detail page
- [ ] Toast notifications for enquiry success/error

### Priority 4: Developer Experience
- [ ] Shared types package (npm workspace)
- [ ] API client generation from OpenAPI spec
- [ ] Storybook for UI components
- [ ] CI/CD pipeline (GitHub Actions: lint, typecheck, test, build)
- [ ] Pre-commit hooks (husky + lint-staged)

### Priority 5: Features
- [ ] Wishlist/favorites (localStorage → backend when auth added)
- [ ] Product comparison
- [ ] Recently viewed products
- [ ] Admin dashboard for enquiry management