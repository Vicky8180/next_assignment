# Database Schema

The database is built with PostgreSQL using Prisma ORM. Everything is defined in [prisma/schema.prisma](../prisma/schema.prisma).

## Entity Relationship Overview

Here's how the data connects:

```
        ┌──────────┐
        │   User   │
        └────┬─────┘
             │
    ┌────────┼────────────┐
    │        │            │
    │ owns   │ member of  │ assigned to
    │        │            │
    ↓        ↓            ↓
┌─────────┐  ┌──────────────┐  ┌──────┐
│ Project │──│ProjectMember │  │ Task │
└─────────┘  └──────────────┘  └──────┘
    │                              │
    │ has many                     │ belongs to
    └──────────────────────────────┘
    
    User also links to:
    - Activity (audit log)
    - Notification (alerts)
```

## Core Entities

### User

Represents everyone who can log in to the system.

**Fields:**
- `id` - Unique identifier (CUID format)
- `email` - Login email (unique, indexed)
- `passwordHash` - bcrypt hashed password (never store plain text!)
- `name` - Display name
- `role` - Either `ADMIN` or `MEMBER`
- `createdAt` / `updatedAt` - Automatic timestamps

**Relationships:**
- Owns multiple Projects (one-to-many)
- Member of multiple Projects through ProjectMember (many-to-many)
- Assigned to multiple Tasks (one-to-many)
- Created multiple Tasks (one-to-many)
- Has Activity log entries
- Receives Notifications

**Example:**
```json
{
  "id": "clxy12345",
  "email": "john@example.com",
  "name": "John Doe",
  "role": "MEMBER"
}
```

### Project

A project groups related tasks together.

**Fields:**
- `id` - Unique identifier
- `name` - Project title (3-100 chars)
- `description` - Detailed explanation (optional)
- `status` - `ACTIVE`, `ON_HOLD`, or `COMPLETED`
- `ownerId` - Who created/owns this project
- `createdAt` / `updatedAt`

**Relationships:**
- Owned by one User
- Has many ProjectMembers (team members)
- Has many Tasks
- Has Activity entries

**Behavior:**
- Deleting owner deletes project (cascade)
- Deleting project deletes all tasks (cascade)

**Example:**
```json
{
  "id": "clxy67890",
  "name": "Website Redesign",
  "status": "ACTIVE",
  "ownerId": "clxy12345"
}
```

### ProjectMember (Junction Table)

Links Users to Projects for team membership.

**Fields:**
- `id` - Unique identifier
- `projectId` - Which project
- `userId` - Which user
- `joinedAt` - When they joined

**Constraints:**
- Unique combination of `projectId` + `userId` (can't join twice)
- Indexed for fast lookups

**Why separate table?**
Many-to-many relationships need a junction table. A user can be on multiple projects, and a project can have multiple users.

### Task

Work items within a project.

**Fields:**
- `id` - Unique identifier
- `title` - What needs to be done
- `description` - Details (optional)
- `status` - `TODO`, `IN_PROGRESS`, or `DONE`
- `priority` - `LOW`, `MEDIUM`, or `HIGH`
- `dueDate` - Deadline (optional)
- `projectId` - Which project this belongs to
- `assigneeId` - Who's responsible (optional)
- `creatorId` - Who created it
- `createdAt` / `updatedAt`

**Relationships:**
- Belongs to one Project (required)
- Assigned to one User (optional)
- Created by one User
- Has Activity entries

**Delete Behavior:**
- Delete project → tasks deleted (cascade)
- Delete assignee → assignee set to null (not deleted)
- Delete creator → task deleted (cascade)

**Indexes:**
- `projectId` - Fast filtering by project
- `assigneeId` - Find user's tasks quickly
- `status` - Kanban board queries
- `priority` - Sorting

**Example:**
```json
{
  "id": "clxy11111",
  "title": "Design homepage mockup",
  "status": "IN_PROGRESS",
  "priority": "HIGH",
  "projectId": "clxy67890",
  "assigneeId": "clxy12345"
}
```

### Activity (Audit Log)

Tracks every action in the system for accountability.

**Fields:**
- `id` - Unique identifier
- `type` - Activity type (enum with 15+ types)
- `description` - Human-readable summary
- `metadata` - JSON with extra details (flexible!)
- `actorId` - Who did this action
- `projectId` - Related project (optional)
- `taskId` - Related task (optional)
- `createdAt` - When it happened

**Activity Types:**
- `PROJECT_CREATED`, `PROJECT_UPDATED`, `PROJECT_DELETED`
- `PROJECT_MEMBER_ADDED`, `PROJECT_MEMBER_REMOVED`
- `TASK_CREATED`, `TASK_UPDATED`, `TASK_DELETED`
- `TASK_ASSIGNED`, `TASK_STATUS_CHANGED`, `TASK_PRIORITY_CHANGED`
- `USER_REGISTERED`, `USER_LOGIN`, `USER_LOGOUT`, `USER_PROFILE_UPDATED`

**Why metadata as JSON?**
Different activity types need different data. JSON gives flexibility without adding 50 columns.

**Example:**
```json
{
  "type": "TASK_STATUS_CHANGED",
  "description": "John changed status from TODO to IN_PROGRESS",
  "metadata": {
    "oldStatus": "TODO",
    "newStatus": "IN_PROGRESS"
  },
  "actorId": "clxy12345",
  "taskId": "clxy11111"
}
```

### Notification

In-app alerts for users about important events.

**Fields:**
- `id` - Unique identifier
- `type` - Notification category
- `title` - Short headline
- `message` - Full text
- `read` - Boolean (default: false)
- `metadata` - JSON with links, extra data
- `userId` - Who receives this
- `createdAt` - When sent

**Notification Types:**
- `TASK_ASSIGNED` - You got a new task
- `TASK_DUE_SOON` - Deadline approaching
- `TASK_COMPLETED` - Task you created was finished
- `PROJECT_UPDATED` - Project details changed
- `MEMBER_ADDED` - New person joined project
- `MEMBER_REMOVED` - Someone left project

**Indexes:**
- `userId` + `read` - Fast unread count queries
- `createdAt` - Sorting by newest

**Example:**
```json
{
  "type": "TASK_ASSIGNED",
  "title": "New Task Assigned",
  "message": "You've been assigned to: Design homepage mockup",
  "read": false,
  "userId": "clxy12345",
  "metadata": {
    "taskId": "clxy11111",
    "projectId": "clxy67890"
  }
}
```

## Enums Reference

### Role
- `ADMIN` - Full system access, can do anything
- `MEMBER` - Standard user, limited to their projects

### ProjectStatus
- `ACTIVE` - Currently being worked on
- `ON_HOLD` - Paused temporarily
- `COMPLETED` - Finished

### TaskStatus
- `TODO` - Not started
- `IN_PROGRESS` - Someone's working on it
- `DONE` - Completed

### TaskPriority
- `LOW` - No rush
- `MEDIUM` - Normal priority
- `HIGH` - Urgent, do first

## Key Indexes Explained

**Why indexes matter:**
Indexes make queries fast. Without them, the database scans every row.

**Our indexes:**

1. **User.email** - Login lookups happen constantly
2. **Project.ownerId** - Finding your projects
3. **Project.status** - Filter by active/completed
4. **Task.projectId** - All tasks in a project
5. **Task.assigneeId** - Your assigned tasks
6. **Task.status** - Kanban columns
7. **Task.priority** - Sort by importance
8. **Activity indexes** - Audit log queries
9. **Notification indexes** - Unread count, recent notifications

**Trade-off:**
Indexes speed up reads but slow down writes. We index what we query often.

## Database Migrations

Migrations are version control for your database structure.

**Current migrations:**
1. `20260209160534_init` - Initial schema (all tables created)
2. `20260209173127_add_activity_and_notifications` - Added audit logs
3. `20260210174927_add_user_activity_types` - Extended activity types

**How to create a migration:**
```bash
# 1. Edit prisma/schema.prisma
# 2. Generate migration
npx prisma migrate dev --name describe_your_change
# 3. Commit both schema.prisma and the migration folder
```

**In production:**
```bash
npx prisma migrate deploy
```

## Data Relationships Explained

### One-to-Many
One parent, many children. Example: One Project has many Tasks.

**In code:**
```typescript
// Get project with all its tasks
const project = await prisma.project.findUnique({
  where: { id: "xyz" },
  include: { tasks: true }
});
```

### Many-to-Many
Multiple records on both sides. Example: Users ↔ Projects (via ProjectMember).

**Why junction table?**
You can't store multiple project IDs in a single user column. Junction table holds all combinations.

**In code:**
```typescript
// Get user with all their projects
const user = await prisma.user.findUnique({
  where: { id: "abc" },
  include: {
    projectMembers: {
      include: { project: true }
    }
  }
});
```

## Prisma Client Usage

**Where we use Prisma:**
- Repository layer ([src/lib/repositories/](../src/lib/repositories/))
- Never in React components (that's what APIs are for)

**Common patterns:**

```typescript
// Find one
prisma.task.findUnique({ where: { id } });

// Find many with filters
prisma.task.findMany({
  where: { projectId, status: "TODO" },
  include: { assignee: true },
  orderBy: { priority: "desc" }
});

// Create
prisma.task.create({
  data: { title, projectId, assigneeId }
});

// Update
prisma.task.update({
  where: { id },
  data: { status: "DONE" }
});

// Delete
prisma.task.delete({ where: { id } });
```

## Schema Maintenance Commands

```bash
# View your data in a GUI
npx prisma studio

# Validate schema syntax
npx prisma validate

# Format schema file
npx prisma format

# Generate TypeScript types
npx prisma generate

# Reset database (WARNING: deletes all data!)
npx prisma migrate reset

# Check migration status
npx prisma migrate status
```

## Future Schema Enhancements

Potential additions (not implemented yet):

1. **File Attachments** - Store URLs to S3 uploads
2. **Comments** - Task discussion threads
3. **Tags** - Label tasks/projects
4. **Time Tracking** - Log hours worked
5. **Recurring Tasks** - Auto-create tasks on schedule
6. **Subtasks** - Break tasks into smaller pieces

## Performance Tips

1. **Always use `include` selectively** - Don't load everything
2. **Add indexes for common queries** - Check slow query logs
3. **Use `select` instead of `include` when possible** - Less data transferred
4. **Batch operations** - `createMany`, `updateMany` for bulk changes
5. **Connection pooling** - Already configured in [src/lib/prisma/client.ts](../src/lib/prisma/client.ts)

## Backup Strategy

**Development:**
```bash
pg_dump task_management > backup.sql
```

**Production:**
Use managed service backups (AWS RDS, Railway, etc.) or scheduled dumps.

## Related Documentation

- [SETUP.md](./SETUP.md) - How to run migrations
- [ARCHITECTURE.md](./ARCHITECTURE.md) - How Prisma fits in the stack
