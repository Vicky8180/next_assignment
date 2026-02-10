# Authentication Flow

This system uses **JWT (JSON Web Tokens)** for authentication. No sessions, no cookies - just tokens.

## Overview

When you log in, you get a token. Include that token in every API request. The server validates it and knows who you are.

**Why JWT?**
- Stateless (no session storage on server)
- Scales horizontally (any server can verify)
- Works great with serverless functions
- Self-contained (token holds user info)

## Login Flow Step-by-Step

### 1. User Submits Credentials

**Frontend:** [src/app/auth/login/page.tsx](../src/app/auth/login/page.tsx)

User enters email and password:
```json
{
  "email": "user@example.com",
  "password": "SecurePass123"
}
```

### 2. API Receives Request

**Route:** [src/app/api/auth/login/route.ts](../src/app/api/auth/login/route.ts)

```typescript
POST /api/auth/login
```

The route handler:
1. Validates input with Zod schema
2. Passes to auth service
3. Returns JWT token or error

### 3. Validate Schema

**Validator:** [src/lib/validators/auth.schema.ts](../src/lib/validators/auth.schema.ts)

Checks:
- Email format is valid
- Password meets requirements (8+ chars, uppercase, lowercase, number)

If validation fails → 400 error immediately.

### 4. Service Authenticates User

**Service:** [src/lib/services/auth.service.ts](../src/lib/services/auth.service.ts)

The `login()` function:
1. Finds user by email in database
2. If not found → "Invalid credentials" error
3. Compares password hash using bcrypt
4. If mismatch → "Invalid credentials" error
5. Generates JWT token
6. Returns token + user data

**Security note:** We say "Invalid credentials" for both cases (user not found, wrong password). This prevents attackers from figuring out which emails exist.

### 5. Hash Comparison

**Utility:** [src/lib/utils/password.ts](../src/lib/utils/password.ts)

```typescript
verifyPassword(plainPassword, hashedPassword)
```

Uses `bcrypt.compare()` to safely check if password matches. This takes a moment (intentional) to make brute-force attacks harder.

### 6. Generate JWT Token

**Utility:** [src/lib/utils/jwt.ts](../src/lib/utils/jwt.ts)

```typescript
generateToken({ userId, email, role })
```

Creates a signed token with:
- **Payload:** User ID, email, role
- **Secret:** JWT_SECRET from environment
- **Expiry:** 7 days (configurable)

**Token structure:**
```
header.payload.signature
```

Example token:
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjbHh5MTIzNDUiLCJlbWFpbCI6InVzZXJAZXhhbXBsZS5jb20iLCJyb2xlIjoiTUVNQkVSIiwiaWF0IjoxNzA3NTYwMDAwLCJleHAiOjE3MDgxNjQ4MDB9.abc123signature
```

You can decode this at [jwt.io](https://jwt.io) to see the payload (but you can't modify it without the secret).

### 7. Return to Client

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGc...",
    "user": {
      "id": "clxy12345",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "MEMBER"
    }
  }
}
```

### 8. Client Stores Token

**Frontend:** [src/store/slices/authSlice.ts](../src/store/slices/authSlice.ts)

Redux stores the token and user in state:
```typescript
dispatch(setCredentials({ token, user }));
```

This makes it available to all components via `useSelector`.

**Note:** In this implementation, the token is stored in Redux state (memory). If the page refreshes, you're logged out. To persist across refreshes, you'd save to localStorage.

### 9. Include Token in Requests

**Every protected API call:**
```http
GET /api/tasks
Authorization: Bearer eyJhbGc...
```

The token goes in the `Authorization` header with the "Bearer" prefix.

## Accessing Protected Routes

### 1. Extract Token from Header

**Middleware:** [src/lib/middleware/auth.middleware.ts](../src/lib/middleware/auth.middleware.ts)

The `authenticateRequest()` function:
1. Reads `Authorization` header
2. Strips "Bearer " prefix
3. If missing → 401 Unauthorized

### 2. Verify Token Signature

**Utility:** [src/lib/utils/jwt.ts](../src/lib/utils/jwt.ts)

```typescript
verifyToken(token)
```

Uses `jsonwebtoken.verify()` with JWT_SECRET:
- Valid signature → returns decoded payload
- Invalid/expired → throws error → 401 response

### 3. Check User Exists

Back in middleware, we verify the user from the token still exists in the database:

```typescript
const user = await prisma.user.findUnique({
  where: { id: payload.userId }
});
```

**Why check the database?**
The token might be valid but:
- User was deleted
- User role changed
- User was banned

We need fresh data, not just what's in the token.

### 4. Attach User to Request

**Middleware pattern:**
```typescript
export function requireAuth<T>(
  handler: (req: NextRequest, user: User, params: T) => Promise<Response>
) {
  return async (req: NextRequest, params: T) => {
    const user = await authenticateRequest(req);
    return handler(req, user, params);
  };
}
```

Now your route handler receives the authenticated user:
```typescript
export const GET = requireAuth(async (req, user, params) => {
  // user is guaranteed to exist and be valid
});
```

## Password Security

### Hashing Passwords

**When user signs up or changes password:**

**Utility:** [src/lib/utils/password.ts](../src/lib/utils/password.ts)

```typescript
hashPassword(plainTextPassword)
```

Uses `bcrypt.hash()` with 12 salt rounds. This means:
- Each password has a unique salt (random data)
- Hashing is intentionally slow (0.2 seconds)
- Same password = different hash every time

**Example:**
```
Password: "SecurePass123"
Hash: "$2a$12$abcd1234...xyz7890" (60 characters)
```

We **never** store plain passwords. Only the hash goes in the database.

### Password Requirements

**Validator:** [src/lib/validators/auth.schema.ts](../src/lib/validators/auth.schema.ts)

Enforces:
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter  
- At least one number

**Password strength check:** [src/lib/utils/password.ts](../src/lib/utils/password.ts)

```typescript
validatePasswordStrength(password)
```

Returns true/false based on regex pattern. Used in signup validation.

### Changing Password

**Route:** [src/app/api/auth/change-password/route.ts](../src/app/api/auth/change-password/route.ts)

```typescript
PUT /api/auth/change-password
Authorization: Bearer <token>
```

**Request body:**
```json
{
  "currentPassword": "OldPass123",
  "newPassword": "NewSecurePass456"
}
```

**Process:**
1. Verify current password (prevent unauthorized changes)
2. Hash new password
3. Update database
4. Return success

**Service:** [src/lib/services/auth.service.ts](../src/lib/services/auth.service.ts)

The `changePassword()` function handles the logic.

## Role-Based Access Control (RBAC)

After authentication, we need authorization: can this user do this action?

### Roles

**Two roles defined in schema:**
- `ADMIN` - Can do everything
- `MEMBER` - Limited permissions

### Permission Mapping

**Middleware:** [src/lib/middleware/rbac.middleware.ts](../src/lib/middleware/rbac.middleware.ts)

```typescript
const ROLE_PERMISSIONS = {
  ADMIN: [
    'project:create', 'project:update', 'project:delete',
    'task:create', 'task:update', 'task:delete',
    'user:manage', 'user:view'
  ],
  MEMBER: [
    'project:create', 'project:update',
    'task:create', 'task:update',
    'user:view'
  ]
};
```

**Usage:**
```typescript
requirePermission('project:delete')(async (req, user) => {
  // Only admins get here
});
```

### Resource Ownership

Some actions require ownership, not just role:

**Example:** Deleting a project
```typescript
// Service layer check
if (project.ownerId !== user.id && user.role !== 'ADMIN') {
  throw new ForbiddenError('Only project owner can delete');
}
```

**Who can do what:**

| Action | Owner | Member | Admin |
|--------|-------|--------|-------|
| View project | ✓ | ✓ | ✓ |
| Update project | ✓ | ✗ | ✓ |
| Delete project | ✓ | ✗ | ✓ |
| Create task | ✓ | ✓ | ✓ |
| Update any task | ✓ | ✗ | ✓ |
| Delete task | ✓ | ✗ | ✓ |

### Access Checks in Services

**Repository:** [src/lib/repositories/project.repository.ts](../src/lib/repositories/project.repository.ts)

```typescript
hasAccess(projectId, userId)
```

Returns true if:
- User is project owner, OR
- User is in project members list

**Service:** [src/lib/services/task.service.ts](../src/lib/services/task.service.ts)

Before creating a task:
```typescript
const hasAccess = await projectRepo.hasAccess(projectId, userId);
if (!hasAccess) {
  throw new ForbiddenError('Not a project member');
}
```

## Token Expiration

Tokens expire after 7 days (configurable via `JWT_EXPIRES_IN` env var).

**What happens when expired?**
1. User makes request with old token
2. Middleware calls `verifyToken()`
3. JWT library throws `TokenExpiredError`
4. Middleware catches it
5. Returns 401 Unauthorized
6. Frontend redirects to login

**To extend session:**
User must log in again. No refresh tokens implemented (could add later).

## Logout Flow

**Client-side only:**
```typescript
dispatch(logout());
```

This clears Redux state. The token becomes inaccessible but is technically still valid until it expires.

**Proper logout (not implemented):**
Would need a token blacklist in Redis. Overkill for most apps since tokens expire quickly.

## Security Considerations

### What We Do

✅ Hash passwords with bcrypt (12 rounds)
✅ JWT tokens time out after 7 days
✅ Verify user exists on every request
✅ Never return password hash in API responses
✅ Validate input before processing
✅ Use Authorization header (not cookies)
✅ Check permissions at service layer

### What We Don't Do (Yet)

❌ Refresh tokens (user must re-login)
❌ Token blacklist (can't revoke before expiry)
❌ Rate limiting (open to brute force)
❌ 2FA / MFA (single factor only)
❌ Password reset via email
❌ Account lockout after failed attempts
❌ HTTPS enforcement in code (handle at infrastructure level)

### Production Checklist

Before deploying:

1. **Strong JWT_SECRET** - Use a random 32+ character string
   ```bash
   openssl rand -base64 32
   ```

2. **HTTPS only** - Force SSL at load balancer/proxy level

3. **Short token expiry** - Consider 1-3 days instead of 7

4. **Environment variables** - Never commit secrets to git

5. **Database encryption** - Use encrypted connections (SSL mode)

6. **Audit logging** - Already implemented via Activity model

## Files Involved

**Core authentication:**
- [src/lib/services/auth.service.ts](../src/lib/services/auth.service.ts) - Login logic
- [src/lib/middleware/auth.middleware.ts](../src/lib/middleware/auth.middleware.ts) - JWT validation
- [src/lib/utils/jwt.ts](../src/lib/utils/jwt.ts) - Token operations
- [src/lib/utils/password.ts](../src/lib/utils/password.ts) - Hashing and verification

**Validation:**
- [src/lib/validators/auth.schema.ts](../src/lib/validators/auth.schema.ts) - Input schemas

**API routes:**
- [src/app/api/auth/login/route.ts](../src/app/api/auth/login/route.ts) - Login endpoint
- [src/app/api/auth/me/route.ts](../src/app/api/auth/me/route.ts) - Get current user
- [src/app/api/auth/change-password/route.ts](../src/app/api/auth/change-password/route.ts) - Update password

**Frontend:**
- [src/store/slices/authSlice.ts](../src/store/slices/authSlice.ts) - Auth state
- [src/components/features/auth/](../src/components/features/auth/) - Login forms

**Authorization:**
- [src/lib/middleware/rbac.middleware.ts](../src/lib/middleware/rbac.middleware.ts) - Permissions

## Testing Authentication

**Manual test with curl:**

```bash
# 1. Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"Pass123!"}'

# Copy the token from response

# 2. Access protected route
curl http://localhost:3000/api/tasks \
  -H "Authorization: Bearer <your-token-here>"

# 3. Try without token (should get 401)
curl http://localhost:3000/api/tasks
```

**Postman collection:**
Could create a collection with saved token variable for easier testing.

## Common Issues

### "Invalid token"
- Token expired (7 days passed)
- Wrong JWT_SECRET in .env
- Token corrupted during copy/paste

### "User not found"
- User was deleted from database
- Token has wrong userId

### "Forbidden"
- User authenticated but lacks permission
- Not a member of the project
- Wrong role for the action

### Token not persisting
- Redux state clears on page refresh
- Need localStorage integration

## Related Documentation

- [ARCHITECTURE.md](./ARCHITECTURE.md) - Where middleware runs
- [DATABASE.md](./DATABASE.md) - User model structure
