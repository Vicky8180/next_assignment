# Local Development Setup

Getting the Task Management System running on your machine is straightforward. This guide walks you through it.

## Prerequisites

You'll need these installed:
- **Node.js** 18+ (check with `node --version`)
- **PostgreSQL** 14+ (or access to a PostgreSQL database)
- **npm** or **pnpm** (package manager)
- **Git** (to clone the repo)

## Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd task-management-system
npm install
```

This installs all dependencies including Next.js, Prisma, React, and Redux Toolkit.

### 2. Database Setup

Create a PostgreSQL database:

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE task_management;
```

Or use a hosted service like Supabase, Railway, or Neon.

### 3. Environment Variables

Create a `.env` file in the project root:

```env
# Database connection
DATABASE_URL="postgresql://username:password@localhost:5432/task_management"

# JWT authentication
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
JWT_EXPIRES_IN="7d"

# API URL (optional, defaults to localhost:3000)
NEXT_PUBLIC_API_URL="http://localhost:3000"

# Node environment
NODE_ENV="development"
```

**Important:** Always use a strong, unique `JWT_SECRET` in production. Never commit `.env` files to git.

### 4. Run Database Migrations

This creates all the tables and relationships:

```bash
npx prisma generate
npx prisma migrate dev
```

The `generate` command creates the Prisma client. The `migrate dev` command runs all migrations and syncs your database schema.

### 5. Seed Database (Optional)

If you want some test data:

```bash
npx prisma db seed
```

This creates a sample admin user and some projects/tasks.

### 6. Start Development Server

```bash
npm run dev
```

The app runs at **http://localhost:3000**

## Project Structure Overview

```
task-management-system/
├── src/
│   ├── app/              # Next.js App Router (routes + API)
│   ├── components/       # React components (UI, features, layout)
│   ├── lib/              # Core logic (services, repos, utils)
│   ├── store/            # Redux state management
│   └── config/           # App configuration
├── prisma/
│   ├── schema.prisma     # Database schema
│   └── migrations/       # Version-controlled DB changes
├── docs/                 # Documentation files
└── public/               # Static assets
```

## Common Issues

### "Cannot connect to database"
- Check that PostgreSQL is running: `pg_ctl status` or `brew services list`
- Verify `DATABASE_URL` in `.env` has correct credentials
- Make sure the database exists: `psql -U postgres -l`

### "Prisma Client not generated"
Run `npx prisma generate` to create the client code.

### "Port 3000 already in use"
Either stop the process using that port or change the port:
```bash
PORT=3001 npm run dev
```

### Build errors after pulling latest code
Clear cache and reinstall:
```bash
rm -rf .next node_modules
npm install
npx prisma generate
```

## Development Workflow

1. **Make changes** to code
2. **Hot reload** automatically updates the browser
3. **Database changes?** Update `schema.prisma` then run:
   ```bash
   npx prisma migrate dev --name describe_your_change
   ```
4. **Check types:** `npm run type-check` (if script exists)

## Useful Commands

```bash
# View database in browser
npx prisma studio

# Reset database (deletes all data!)
npx prisma migrate reset

# Check migration status
npx prisma migrate status

# Format Prisma schema
npx prisma format

# Build for production
npm run build

# Run production build locally
npm run start
```

## Next Steps

Once you have the app running:
- Check out [ARCHITECTURE.md](./ARCHITECTURE.md) to understand the system design
- Read [DATABASE.md](./DATABASE.md) for schema details
- See [AUTHENTICATION.md](./AUTHENTICATION.md) for how login works

## Default Credentials

If you ran the seed script, try:
- **Email:** admin@example.com
- **Password:** Admin123!

(These are defined in your seed file and should be changed in production)
