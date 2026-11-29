# AI Usage Notes

## Tools and Models Used

- **Claude Code** (Anthropic) - Primary development agent
  - Models used: Sonnet 5, Opus 5.5, Haiku 5.5, Sonnet 5.5 (switched during session)
- **RTK (Rust Token Killer)** - Token-optimized CLI proxy for bash commands
- **Fake Store API** - External product data source

## Agent Instruction Files

The following files were committed to the repository and used to guide AI behavior:

### CLAUDE.md (Global)
```markdown
@RTK.md
```
Points to RTK.md for token optimization instructions.

### RTK.md (Global)
Documents the `rtk` CLI proxy usage:
- `rtk gain` - Token savings analytics
- `rtk proxy <cmd>` - Execute raw command without filtering
- Hook-based automatic rewriting of bash commands

## Plan/Spec

The development followed this progression:

### Phase 1: Project Setup (Monorepo)
- Initialize npm workspaces with frontend/backend
- Configure TypeScript, ESLint, Prettier, Vite
- Set up Tailwind CSS, React Router, Zustand, React Hook Form

### Phase 2: Backend API
- Express + TypeScript server
- Proxy routes for Fake Store API (`/products/*`)
- Category transformation (lowercase API → capitalized display)
- Enquiry endpoint with Zod validation
- Pagination, sorting, filtering logic

### Phase 3: Frontend Core
- Layout (Header, Footer) with responsive navigation
- Home page: 5 featured products with skeleton loading
- Products page: Grid, search, category filter, pagination
- Product detail page with enquiry modal
- Zustand store for product state management

### Phase 4: Bug Fixes & Polish
- Fixed category filtering (slug vs name mismatch)
- Fixed route param vs query param mismatch
- Fixed Home page loading state (separate featured/categories flags)
- Fixed API route prefixes (`/products/categories` not `/categories`)
- Header cleanup: "Product Catalogue" branding, removed unused nav links

### Phase 5: Documentation
- Rewrote README to match actual implementation
- Created DECISIONS.md
- Created AI_USAGE.md

## Key Prompts/Moments That Shaped the Solution

### 1. Initial Requirements Clarification
> "it has to be done on react on front end and node js on backend with AWS"
> "this is the whole pdf requirement page content, its not challenge right, its product need to display"

**Impact**: Shifted from "coding challenge platform with Bedrock" to "product catalogue with Fake Store API". The PDF was the actual spec, not a meta-challenge.

### 2. Backend Proxy Requirement
> "Backend must proxy Fake Store API (no direct client calls)"

**Impact**: All frontend API calls go through `/api/v1/products/*` on backend. Backend handles sorting, filtering, pagination - not Fake Store API.

### 3. Category Filtering Bug
> "in the products page, all products are displaying, but when i select associate filter like electronics, jewelary, mens clothing, womens clothing list is not updating"

**Impact**: Discovered dual issue:
- CategoryNav used slugs in URLs (`men's-clothing`)
- Backend expected original names (`men's clothing`)
- Frontend used query params but route used path params

**Fix**: CategoryNav now uses original names (URL-encoded), Products page reads route param, converts to lowercase for backend.

### 4. Home Page Loading Stuck
> "shared isLoading caused stuck skeletons - split into isLoadingFeatured/isLoadingCategories"

**Impact**: Zustand store now has separate loading flags per data type. Home page shows featured skeletons independently from category pills loading.

### 5. Header Cleanup
> "remove the Challenges and AI generator from navigation header section and change AI Native challenge to something meaningful"

**Impact**: Simplified header to just "Product Catalogue" with Package icon. Removed dead routes.

## Where AI Got Something Wrong and How It Was Caught

### 1. Wrong Project Interpretation (Initial)
**AI**: Built a "coding challenge platform with AWS Bedrock" based on first message
**Caught**: User provided full PDF - it was a Fake Store API product catalogue
**Fix**: Complete rewrite of backend/frontend to match actual requirements

### 2. API Route Mismatch
**AI**: Frontend called `/categories` and `/enquiries`
**Backend**: Routes at `/products/categories` and `/products/enquiries`
**Caught**: 404 errors in browser console
**Fix**: Updated `frontend/src/services/api.ts` to use correct prefixes

### 3. Paginated Response Handling
**AI**: Assumed backend returns `Product[]` directly
**Backend**: Returns `{ data: Product[], total, page, limit }`
**Caught**: TypeScript errors, empty product grids
**Fix**: Added `PaginatedResponse<T>` type, updated store to read `response.data.data`

### 4. Category Slug vs Name
**AI**: Used slugs everywhere (`men's-clothing`)
**Backend**: Filters by exact category name (`men's clothing`)
**Fake Store API**: Expects lowercase (`men's clothing`)
**Caught**: Category filter returned 0 products
**Fix**: 
- CategoryNav: URLs use original names (URL-encoded)
- Products page: Match by name or slug for backward compat
- Backend service: Convert to lowercase before Fake Store call

### 5. Shared Loading State
**AI**: Single `isLoading` for all store fetches
**Caught**: Home page featured products skeleton never cleared when categories still loading
**Fix**: Split into `isLoading`, `isLoadingFeatured`, `isLoadingCategories`

### 6. Missing Dependencies
**AI**: Used `react-hook-form`, `@hookform/resolvers`, `zod` without installing
**Caught**: Build failures
**Fix**: `npm install react-hook-form @hookform/resolvers zod`

### 7. TypeScript Build Errors
**AI**: Unused imports, wrong Badge variant types, missing helper functions
**Caught**: `npm run build` failures
**Fix**: Removed unused imports, fixed variant types, added `getCategoryColor`/`getStatusColor`

### 8. Route Parameter vs Query Parameter
**AI**: App.tsx defined `/products/category/:category` but Products page read query params
**Caught**: Direct category URLs showed all products
**Caught by**: User testing `http://localhost:3001/products/category/electronics`
**Fix**: Products page uses `useParams()` for route param, `useSearchParams()` for search/page

## Time Spent (Approximate)

| Phase | Time |
|-------|------|
| Planning & Requirements Clarification | ~1 hour |
| Project Setup (monorepo, tooling) | ~1.5 hours |
| Backend Development | ~2 hours |
| Frontend Development | ~3 hours |
| Bug Fixes & Integration | ~2.5 hours |
| Testing & Manual Verification | ~1 hour |
| Documentation (README, DECISIONS, AI_USAGE) | ~1 hour |
| **Total** | **~12 hours** |

Note: Time includes context switching between multiple model versions and RTK token optimization overhead.