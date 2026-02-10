# Task Management System

A modern, full-stack task management application built with Next.js, featuring real-time collaboration, role-based access control, and an intuitive Kanban interface.

## Quick Start

Get the app running in 3 steps:

```bash
# 1. Install dependencies
npm install

# 2. Setup database and environment
cp .env.example .env
# Edit .env with your database credentials

# 3. Run migrations and start
npx prisma migrate dev
npm run dev
```

Visit **http://localhost:3000** and start managing tasks.

> **New here?** Start with [docs/SETUP.md](docs/SETUP.md) for detailed setup instructions.

## What This App Does

- **Projects** - Organize work into projects with teams
- **Tasks** - Create, assign, and track tasks with status and priority
- **Kanban Board** - Drag-and-drop interface for managing task status
- **Notifications** - Get notified when tasks are assigned or updated
- **Activity Feed** - See who did what and when
- **Role-Based Access** - Admin and Member roles with permissions
- **Real-Time Updates** - Notifications poll for updates every 30 seconds

## Tech Stack

**Frontend:**
- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS
- Redux Toolkit (state management)
- Framer Motion (animations)
- @dnd-kit (drag and drop)

**Backend:**
- Next.js API Routes
- Prisma 7 (ORM)
- PostgreSQL (database)
- JWT (authentication)
- Zod (validation)

**Infrastructure:**
- Vercel (recommended hosting)
- Any PostgreSQL provider (Supabase, Railway, AWS RDS)

## Project Structure

```
task-management-system/
├── docs/                    # Documentation (you are here!)
│   ├── SETUP.md            # Local development setup
│   ├── ARCHITECTURE.md     # System design overview
│   ├── DATABASE.md         # Schema and relationships
│   ├── AUTHENTICATION.md   # Auth flow details
│   ├── DEPLOYMENT.md       # Production deployment guide
│   └── INFRASTRUCTURE.md   # DNS, AWS concepts
│
├── src/
│   ├── app/                # Next.js routes (pages + API)
│   ├── components/         # React components
│   │   ├── ui/            # Reusable primitives (Button, Card, etc.)
│   │   ├── features/      # Business components (KanbanBoard, etc.)
│   │   └── layout/        # Header, Sidebar
│   ├── lib/               # Core logic
│   │   ├── services/      # Business logic layer
│   │   ├── repositories/  # Database access layer
│   │   ├── middleware/    # Auth, RBAC, error handling
│   │   ├── utils/         # Helpers (JWT, password, etc.)
│   │   └── validators/    # Zod schemas
│   ├── store/             # Redux state management
│   └── config/            # App configuration
│
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── migrations/        # Version-controlled DB changes
│
└── public/                # Static assets
```

## Documentation Index

### Getting Started
- **[SETUP.md](docs/SETUP.md)** - Install dependencies, setup database, run locally
- **[ARCHITECTURE.md](docs/ARCHITECTURE.md)** - How the system is structured

### Understanding the Code
- **[DATABASE.md](docs/DATABASE.md)** - Schema details, relationships, ER diagram
- **[AUTHENTICATION.md](docs/AUTHENTICATION.md)** - Login flow, JWT, RBAC

### Deployment & Operations
- **[DEPLOYMENT.md](docs/DEPLOYMENT.md)** - Deploy to production (Vercel, VPS, Docker)
- **[INFRASTRUCTURE.md](docs/INFRASTRUCTURE.md)** - DNS, nameservers, AWS services explained

## Architecture Overview

The app follows a **layered architecture** with clear separation:

```
React Components (Frontend)
          ↓
   API Routes (Next.js)
          ↓
    Service Layer (Business Logic)
          ↓
   Repository Layer (Data Access)
          ↓
   Prisma ORM (Database Queries)
          ↓
      PostgreSQL
```

**Why this structure?**
- Each layer has one job
- Easy to test independently
- Can swap implementations without rewriting
- Clear patterns for new developers

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for details.

## Database Schema

Six main entities:

1. **User** - People who use the app
2. **Project** - Containers for tasks
3. **ProjectMember** - Links users to projects (team membership)
4. **Task** - Work items with status, priority, assignee
5. **Activity** - Audit log of all actions
6. **Notification** - Real-time alerts for users

**Relationships:**
- A Project has many Tasks
- A User can be on many Projects (many-to-many via ProjectMember)
- A Task belongs to one Project and can be assigned to one User
- Everything logs Activities for accountability

See [docs/DATABASE.md](docs/DATABASE.md) for schema diagrams and details.

## Authentication & Authorization

**Authentication:** JWT tokens

1. Login with email/password
2. Get JWT token (expires in 7 days)
3. Include token in every API request
4. Middleware validates token and extracts user

**Authorization:** Role-based (RBAC)

- **ADMIN** - Full access to everything
- **MEMBER** - Can create projects, manage their tasks

Plus resource-level checks (only project owner can delete project).

See [docs/AUTHENTICATION.md](docs/AUTHENTICATION.md) for complete flow.

## Key Features Explained

### Kanban Board

Drag and drop tasks between columns (TODO → IN_PROGRESS → DONE).

- Uses @dnd-kit library
- Optimistic UI updates (instant feedback)
- Logs activity on status change
- Built in [src/components/features/tasks/KanbanBoard.tsx](src/components/features/tasks/KanbanBoard.tsx)

### Notifications

Users get notified when:
- Task assigned to them
- Project they're on is updated
- Added/removed from project

Frontend polls `/api/notifications/unread-count` every 30 seconds to check for new notifications.

### Activity Logging

Every significant action is logged:
- Who did it
- What they did
- When it happened
- Related project/task

Stored in `Activity` table. Useful for auditing and debugging.

## API Endpoints

### Auth
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/change-password` - Update password

### Projects
- `GET /api/projects` - List projects
- `POST /api/projects` - Create project
- `GET /api/projects/:id` - Get project details
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Tasks
- `GET /api/tasks` - List tasks (with filters)
- `POST /api/tasks` - Create task
- `GET /api/tasks/:id` - Get task details
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task

## Development Workflow

1. **Create a feature branch**
   ```bash
   git checkout -b feature/task-comments
   ```

2. **Make changes** to code

3. **Test manually**

4. **Commit changes**
   ```bash
   git add .
   git commit -m "Add task comments feature"
   ```

5. **Push and create PR**
   ```bash
   git push origin feature/task-comments
   ```

## Deployment

### Quick Deploy to Vercel

1. Push code to GitHub
2. Import project in Vercel dashboard
3. Set environment variables (DATABASE_URL, JWT_SECRET)
4. Deploy

Takes 2 minutes. Vercel handles SSL, CDN, and scaling.

### Self-Hosted

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for:
- VPS setup (EC2, DigitalOcean)
- Docker deployment
- Nginx configuration
- SSL certificates

## Environment Variables

Required variables:

```env
# Database
DATABASE_URL="postgresql://user:pass@host:5432/dbname"

# JWT Authentication
JWT_SECRET="your-super-secret-key-min-32-chars"
JWT_EXPIRES_IN="7d"

# API URL (optional)
NEXT_PUBLIC_API_URL="http://localhost:3000"

# Environment
NODE_ENV="development"
```

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for production configuration.

## Common Commands

```bash
# Development
npm run dev              # Start dev server
npm run build            # Build for production
npm run start            # Run production build

# Database
npx prisma generate      # Generate Prisma client
npx prisma migrate dev   # Run migrations (dev)
npx prisma migrate deploy # Run migrations (prod)
npx prisma studio        # Open database GUI

# Code Quality
npm run lint             # Run ESLint
npm run type-check       # Check TypeScript (if script exists)

# Testing (when implemented)
npm test                 # Run tests
npm test -- --watch      # Watch mode
npm test -- --coverage   # With coverage
```

## Troubleshooting

### "Cannot connect to database"
Check your DATABASE_URL in .env and ensure PostgreSQL is running.

### "Invalid token"
Token might be expired. Login again. Check JWT_SECRET matches across restarts.

### "Prisma Client not available"
Run `npx prisma generate` to create the client.

### Port 3000 in use
Stop other processes or use a different port: `PORT=3001 npm run dev`

More solutions in [docs/SETUP.md](docs/SETUP.md).

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly (manual or automated)
5. Submit a pull request

Code style:
- TypeScript for type safety
- Zod for validation
- Meaningful variable names
- Comments for complex logic

## Security

- Passwords hashed with bcrypt (12 rounds)
- JWT tokens with expiration
- Input validation on all endpoints
- Parameterized queries (Prisma prevents SQL injection)
- Environment variables for secrets
- HTTPS enforced in production

Report security issues to: [your-email@example.com]

## Performance

Current optimizations:
- Database indexes on foreign keys and search fields
- Connection pooling (max 20 connections)
- React Server Components for initial render
- Static asset caching
- Optimistic UI updates

Future improvements:
- Redis for caching
- Image optimization with S3
- API response pagination
- Database query optimization

## License

MIT License - feel free to use this project for learning or commercial purposes.

## Contact

- **Repository:** [GitHub URL]
- **Issues:** [GitHub Issues URL]
- **Email:** [your-email@example.com]

## Acknowledgments

Built with:
- [Next.js](https://nextjs.org/) - React framework
- [Prisma](https://www.prisma.io/) - ORM
- [Tailwind CSS](https://tailwindcss.com/) - Styling
- [Redux Toolkit](https://redux-toolkit.js.org/) - State management
- [Framer Motion](https://www.framer.com/motion/) - Animations

---

**Ready to get started?** Head to [docs/SETUP.md](docs/SETUP.md) for detailed setup instructions.

**Questions?** Check the [docs/](docs/) folder - everything is documented there.
