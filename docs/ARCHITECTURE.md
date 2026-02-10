# System Architecture

This document explains how the Task Management System is structured and how different pieces work together.

## Tech Stack

**Frontend:**
- Next.js 16 (App Router with React Server Components)
- React 19 (UI library)
- Redux Toolkit (global state management)
- Tailwind CSS (styling)
- Framer Motion (animations)
- @dnd-kit (drag and drop for Kanban board)

**Backend:**
- Next.js API Routes (serverless functions)
- Prisma 7 (ORM for database operations)
- PostgreSQL (relational database)
- JWT (authentication tokens)
- bcrypt (password hashing)

**Tooling:**
- TypeScript (type safety)
- Zod (runtime validation)
- ESLint (code quality)

## High-Level Architecture

The app follows a **layered architecture** pattern with clear separation of concerns:

```
┌─────────────────────────────────────────────────┐
│  Browser (React Components + Redux State)      │
└───────────────┬─────────────────────────────────┘
                │ HTTP Requests
                ↓
┌─────────────────────────────────────────────────┐
│  API Routes (Next.js Route Handlers)            │
│  - Receive requests                             │
│  - Validate input (Zod schemas)                 │
│  - Check authentication (JWT middleware)        │
└───────────────┬─────────────────────────────────┘
                │ Function calls
                ↓
┌─────────────────────────────────────────────────┐
│  Service Layer                                  │
│  - Business logic                               │
│  - Authorization checks (RBAC)                  │
│  - Orchestrate operations                       │
└───────────────┬─────────────────────────────────┘
                │ Data operations
                ↓
┌─────────────────────────────────────────────────┐
│  Repository Layer                               │
│  - Database queries                             │
│  - Data access patterns                         │
│  - Query optimization                           │
└───────────────┬─────────────────────────────────┘
                │ Prisma Client
                ↓
┌─────────────────────────────────────────────────┐
│  PostgreSQL Database                            │
└─────────────────────────────────────────────────┘
```

## Directory Structure

### `/src/app/` - Next.js App Router
This is where routing happens. Each folder = a route.

- `app/page.tsx` → Homepage
- `app/dashboard/page.tsx` → Dashboard page
- `app/api/tasks/route.ts` → `/api/tasks` endpoint

**API Routes Pattern:**
- `api/tasks/route.ts` - Collection endpoint (GET all, POST new)
- `api/tasks/[id]/route.ts` - Single resource (GET, PUT, DELETE by ID)

### `/src/lib/` - Core Logic

**Services** (`lib/services/`)
Business logic lives here. Each service handles one domain:
- `auth.service.ts` - Login, password management
- `task.service.ts` - Task CRUD, status updates
- `project.service.ts` - Project management, member handling
- `notification.service.ts` - Creating and sending notifications
- `activity.service.ts` - Logging user actions

**Repositories** (`lib/repositories/`)
Database operations. Clean abstraction over Prisma:
- `task.repository.ts` - Task queries (findById, findMany, create, update)
- `project.repository.ts` - Project queries + access checks
- `user.repository.ts` - User lookups

**Middleware** (`lib/middleware/`)
- `auth.middleware.ts` - JWT verification, user extraction
- `rbac.middleware.ts` - Role-based permission checks
- `error.middleware.ts` - Centralized error handling

**Utilities** (`lib/utils/`)
- `jwt.ts` - Token generation and validation
- `password.ts` - Hashing and verification
- `validation.ts` - Common validators
- `api-response.ts` - Standardized response format
- `errors.ts` - Custom error classes

**Validators** (`lib/validators/`)
Zod schemas for input validation:
- `auth.schema.ts` - Login, signup validation
- `task.schema.ts` - Task creation/update rules
- `project.schema.ts` - Project validation

### `/src/components/` - React Components

**Structure:**
```
components/
├── ui/              # Reusable primitives (Button, Card, Input)
├── features/        # Domain-specific (TaskList, ProjectCard)
├── layout/          # Page structure (Header, Sidebar)
├── animation/       # Motion components (FadeIn, SmoothScroll)
└── shared/          # Cross-cutting (ErrorBoundary)
```

**Design Philosophy:**
- **UI components** are generic and reusable
- **Feature components** are specific to business logic
- Everything is composable and typed

### `/src/store/` - State Management

Redux Toolkit slices:
- `authSlice.ts` - User authentication state
- `projectSlice.ts` - Projects list and current project
- `taskSlice.ts` - Tasks data
- `notificationSlice.ts` - Notifications and unread count
- `uiSlice.ts` - Modal states, loading indicators

**Why Redux?**
- Predictable state updates
- Time-travel debugging with DevTools
- Easy to test
- Works well with TypeScript

### `/prisma/` - Database

- `schema.prisma` - Single source of truth for DB structure
- `migrations/` - Version-controlled schema changes
- Each migration is SQL that transforms the database

## Request Flow Example

Let's trace what happens when a user creates a task:

1. **User submits form** → React component dispatches Redux action
2. **API call** → `POST /api/tasks` with task data
3. **Route handler** ([src/app/api/tasks/route.ts](src/app/api/tasks/route.ts))
   - Validates JWT (auth middleware)
   - Parses request body
   - Validates with Zod schema
4. **Service layer** ([src/lib/services/task.service.ts](src/lib/services/task.service.ts))
   - Checks if user has access to the project
   - Verifies assignee is a project member
   - Calls repository to create task
   - Logs activity
   - Sends notification to assignee
5. **Repository** ([src/lib/repositories/task.repository.ts](src/lib/repositories/task.repository.ts))
   - Builds Prisma query
   - Includes related data (project, assignee)
   - Returns created task
6. **Response** → JSON with task data
7. **Redux update** → State refreshed, UI re-renders

## Authentication Flow

JWT-based authentication with middleware protection:

```
Login Request
     ↓
Validate credentials
     ↓
Generate JWT token
     ↓
Return token to client
     ↓
Store in Redux state
     ↓
Include in all subsequent requests (Authorization header)
     ↓
Middleware validates token on each protected route
```

See [AUTHENTICATION.md](./AUTHENTICATION.md) for detailed flow.

## Authorization Strategy

**Two-level security:**

1. **Authentication** (middleware) - Are you logged in?
2. **Authorization** (service layer) - Can you do this action?

**Roles:**
- `ADMIN` - Full access to everything
- `MEMBER` - Limited to their projects

**Resource-level checks:**
- Project owner? Can delete project
- Task assignee? Can update task
- Project member? Can view tasks

Implemented in [src/lib/middleware/rbac.middleware.ts](src/lib/middleware/rbac.middleware.ts)

## Error Handling Strategy

**Custom Error Classes:**
- `ValidationError` - Bad input (400)
- `UnauthorizedError` - Not logged in (401)
- `ForbiddenError` - Logged in but no permission (403)
- `NotFoundError` - Resource doesn't exist (404)
- `ConflictError` - Duplicate data (409)

**Error Middleware** wraps all routes:
1. Try to execute route logic
2. If error thrown, catch it
3. Transform to standard format
4. Return appropriate HTTP status
5. Log for debugging

**Response format:**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Task title is required",
    "details": {...}
  },
  "meta": {
    "timestamp": "2026-02-10T10:30:00Z"
  }
}
```

## Database Connection Strategy

Prisma client uses **connection pooling** (configured in [src/lib/prisma/client.ts](src/lib/prisma/client.ts)):
- Max 20 connections
- 30-second idle timeout
- Singleton pattern to prevent multiple instances in dev

**Why pooling?**
- Reuses connections (faster)
- Prevents "too many connections" errors
- Handles concurrent requests efficiently

## Real-Time Features

**Notification Polling:**
- Frontend polls `/api/notifications/unread-count` every 30 seconds
- Updates badge on notification bell
- Implemented in [src/hooks/useNotificationPolling.ts](src/hooks/useNotificationPolling.ts)

**Future Enhancement:**
Could use WebSockets or Server-Sent Events for true real-time updates.

## Performance Considerations

**Database:**
- Strategic indexes on foreign keys and search columns
- Prisma's lazy loading with explicit `include`
- Query result pagination (not yet implemented)

**Frontend:**
- React Server Components for initial page load
- Client-side hydration for interactivity
- Redux for avoiding prop drilling
- Optimistic UI updates in Kanban board

**API:**
- Serverless functions scale automatically
- Stateless design (JWT, no sessions)
- Middleware caching opportunities (not yet implemented)

## Security Measures

- Passwords hashed with bcrypt (12 rounds)
- JWT tokens expire after 7 days
- SQL injection prevention (Prisma parameterized queries)
- Input validation on all endpoints (Zod)
- RBAC for authorization
- HTTPS required in production
- Environment variables for secrets

## Scalability Notes

**Current limits:**
- Database connection pool: 20 (can increase)
- JWT stored client-side (no server session)
- File uploads not implemented (would need S3)

**To scale:**
1. Use CDN for static assets
2. Add Redis for caching
3. Horizontal scaling with load balancer
4. Move uploads to S3
5. Consider read replicas for database

## Development Principles

**Why this architecture?**
- **Separation of concerns** - Each layer has one job
- **Testability** - Services can be tested independently
- **Type safety** - TypeScript everywhere
- **Maintainability** - Clear patterns, easy to onboard
- **Scalability** - Can swap implementations without rewriting

**Trade-offs:**
- More files to navigate (but organized)
- Some boilerplate (but consistent)
- Learning curve (but pays off)

## Related Documentation

- [DATABASE.md](./DATABASE.md) - Schema and relationships
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Production deployment
- [INFRASTRUCTURE.md](./INFRASTRUCTURE.md) - DNS and AWS concepts
