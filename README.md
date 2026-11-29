# Product Catalogue - AI-Native Engineer Challenge

A full-stack product catalogue application using the Fake Store API as the data source. Features include a home page with featured products, category filtering, search, product details, and an enquiry form.

## Architecture

- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS
- **Backend**: Node.js + Express + TypeScript
- **Data Source**: Fake Store API (proxied through backend)
- **State Management**: Zustand
- **Forms**: React Hook Form + Zod validation
- **Deployment**: Docker (multi-stage), AWS compatible

## Project Structure

```
ai-native-challenge/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   │   ├── layout/       # Layout components (Header, Footer, Layout)
│   │   │   ├── ui/           # Base UI components (Button, Input, Card, etc.)
│   │   │   └── product/      # Product-specific components
│   │   ├── pages/            # Page components (Home, Products, ProductDetail)
│   │   ├── services/         # API services (Axios)
│   │   ├── stores/           # Zustand state management
│   │   ├── types/            # TypeScript types
│   │   └── utils/            # Utility functions
│   └── package.json
├── backend/                   # Node.js backend application
│   ├── src/
│   │   ├── config/           # Configuration
│   │   ├── controllers/      # Request handlers
│   │   ├── routes/           # API routes
│   │   ├── services/         # Business logic (Fake Store API proxy)
│   │   ├── types/            # TypeScript types
│   │   └── index.ts          # Express app entry point
│   └── package.json
└── package.json              # Root workspace configuration
```

## Getting Started

### Prerequisites

- Node.js 20+
- npm 10+

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Start development servers:
   ```bash
   npm run dev
   ```

   This starts:
   - Frontend: http://localhost:3000 (proxies API to backend)
   - Backend: http://localhost:3001 (API at /api/v1)

### Environment Variables

#### Backend (.env)

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| PORT | Server port | No | 3001 |
| NODE_ENV | Environment | No | development |
| FAKESTORE_API_URL | Fake Store API base URL | No | https://fakestoreapi.com |
| CORS_ORIGIN | Allowed CORS origins | No | http://localhost:3000 |

#### Frontend (.env)

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| VITE_API_URL | Backend API URL | No | /api/v1 |

## API Endpoints

### Products

- `GET /api/v1/products/featured` - Get featured (top-rated) products
- `GET /api/v1/products` - List all products (paginated, filterable, sortable)
- `GET /api/v1/products/search` - Search products by query
- `GET /api/v1/products/category/:category` - Get products by category
- `GET /api/v1/products/:id` - Get product by ID
- `GET /api/v1/products/categories` - Get all categories

### Enquiries

- `POST /api/v1/products/enquiries` - Submit product enquiry

## Development

### Code Style

- ESLint + Prettier for formatting
- TypeScript strict mode
- Conventional commits

### Testing

```bash
# Run all tests
npm test

# Run backend tests
npm run test --workspace=backend

# Run frontend tests
npm run test --workspace=frontend
```

### Build

```bash
# Build all packages
npm run build

# Build frontend
npm run build --workspace=frontend

# Build backend
npm run build --workspace=backend
```

## Docker

```bash
# Build images
docker build -t product-catalogue-frontend ./frontend
docker build -t product-catalogue-backend ./backend

# Run with docker-compose
docker-compose up -d
```

## Deployment

### AWS (ECS/Fargate)

1. Build and push Docker images to ECR
2. Create ECS task definitions for frontend and backend
3. Set up Application Load Balancer
4. Configure target groups and health checks
5. Deploy services with appropriate scaling policies

### Environment Variables for Production

- Set `NODE_ENV=production` for backend
- Configure `CORS_ORIGIN` to your frontend domain
- Use AWS Secrets Manager for any sensitive config

## Features Implemented

1. **Home Page** - 5 featured (top-rated) products with skeleton loading
2. **Products Page** - Paginated product grid with:
   - Search by name/description
   - Category filter (sidebar radio buttons + top navigation pills)
   - Sort by rating, price, title
3. **Product Detail Page** - Full product info with enquiry button
4. **Enquiry Form** - Modal with validation, submits to backend (logs to console as simulated email)
5. **Responsive Design** - Mobile-first with Tailwind CSS

## Tech Stack Details

### Frontend
- React 18 with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- Zustand for state management
- React Router v6 for navigation
- React Hook Form + Zod for forms
- Axios for API calls
- Lucide React for icons

### Backend
- Express.js with TypeScript
- Zod for validation
- Axios for Fake Store API proxy
- Helmet for security
- Morgan for logging
- CORS for cross-origin requests

## License

MIT