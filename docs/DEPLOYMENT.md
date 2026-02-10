# Deployment Guide

This guide covers deploying the Task Management System to production.

## Pre-Deployment Checklist

Before deploying, make sure:

- [ ] All tests pass (when implemented)
- [ ] Environment variables are configured
- [ ] Database is set up and migrations are ready
- [ ] JWT_SECRET is strong and unique
- [ ] Build completes without errors
- [ ] API endpoints tested manually

## Environment Variables for Production

Create a `.env.production` file or set these in your hosting platform:

```env
# Database (PostgreSQL connection string)
DATABASE_URL="postgresql://user:password@host:5432/database?sslmode=require"

# Authentication
JWT_SECRET="<use-a-strong-random-string-32-chars-minimum>"
JWT_EXPIRES_IN="7d"

# API URL (your production domain)
NEXT_PUBLIC_API_URL="https://yourdomain.com"

# Node environment
NODE_ENV="production"
```

### Generating a Strong JWT_SECRET

```bash
# On Linux/Mac
openssl rand -base64 32

# On Windows (PowerShell)
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))
```

Copy the output and use it as your JWT_SECRET.

## Building for Production

### 1. Install Dependencies

```bash
npm install --production=false
```

### 2. Generate Prisma Client

```bash
npx prisma generate
```

### 3. Build the Application

```bash
npm run build
```

This creates an optimized production build in `.next/` folder.

**What happens during build:**
- TypeScript compilation
- React Server Components optimization
- Static page generation
- Asset bundling and minification
- Image optimization

### 4. Test Production Build Locally

```bash
npm run start
```

Visit `http://localhost:3000` to verify everything works.

## Database Setup for Production

### Running Migrations

**Important:** Always backup your database before running migrations in production.

```bash
# Deploy migrations (doesn't reset data)
npx prisma migrate deploy
```

**Never use** `prisma migrate dev` in production - it can reset your database!

### Database Connection Pooling

Production databases need connection limits. Our Prisma client is already configured with:
- Max 20 connections
- 30-second idle timeout
- Connection pooling enabled

See [src/lib/prisma/client.ts](../src/lib/prisma/client.ts) for configuration.

### PostgreSQL SSL Mode

Production databases should use SSL:
```
DATABASE_URL="postgresql://user:pass@host:5432/db?sslmode=require"
```

Most managed services (Railway, Supabase, AWS RDS) enforce this by default.

## Deployment Options

### Option 1: Vercel (Recommended for Next.js)

**Why Vercel?**
- Built by Next.js creators
- Zero-config deployment
- Automatic HTTPS
- Global CDN
- Serverless functions
- Free tier available

**Steps:**

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Login**
   ```bash
   vercel login
   ```

3. **Deploy**
   ```bash
   vercel
   ```
   
   Follow prompts to link project.

4. **Set Environment Variables**
   
   In Vercel dashboard:
   - Go to Project Settings → Environment Variables
   - Add `DATABASE_URL`, `JWT_SECRET`, etc.
   - Redeploy for changes to take effect

5. **Run Migrations**
   ```bash
   # SSH into Vercel or run locally against production DB
   DATABASE_URL="<production-url>" npx prisma migrate deploy
   ```

**Production URL:** `https://your-project.vercel.app`

**Custom domain:**
- Go to Project Settings → Domains
- Add your domain
- Configure DNS (see DNS section below)

### Option 2: Self-Hosted (VPS/VM)

For AWS EC2, DigitalOcean, Linode, etc.

**1. Server Requirements:**
- Node.js 18+
- PostgreSQL 14+
- Nginx (reverse proxy)
- PM2 (process manager)
- SSL certificate (Let's Encrypt)

**2. Setup Server:**

```bash
# Connect via SSH
ssh user@your-server-ip

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PostgreSQL
sudo apt-get install postgresql postgresql-contrib

# Install PM2
sudo npm install -g pm2

# Install Nginx
sudo apt-get install nginx
```

**3. Clone Repository:**

```bash
cd /var/www
git clone <your-repo-url> task-management
cd task-management
npm install
```

**4. Configure Environment:**

```bash
nano .env.production
# Add your environment variables
```

**5. Build Application:**

```bash
npm run build
```

**6. Setup PM2:**

```bash
# Start application
pm2 start npm --name "task-management" -- start

# Auto-restart on reboot
pm2 startup
pm2 save
```

**7. Configure Nginx:**

```nginx
# /etc/nginx/sites-available/task-management
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/task-management /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

**8. Setup SSL (Let's Encrypt):**

```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

**9. Database Setup:**

```bash
# Create database
sudo -u postgres psql
CREATE DATABASE task_management;
CREATE USER taskuser WITH PASSWORD 'securepassword';
GRANT ALL PRIVILEGES ON DATABASE task_management TO taskuser;
\q

# Run migrations
npx prisma migrate deploy
```

### Option 3: Docker Deployment

**Dockerfile:**
```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies
RUN npm ci --only=production

# Copy source
COPY . .

# Generate Prisma Client
RUN npx prisma generate

# Build application
RUN npm run build

# Expose port
EXPOSE 3000

# Start app
CMD ["npm", "start"]
```

**docker-compose.yml:**
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: ${DATABASE_URL}
      JWT_SECRET: ${JWT_SECRET}
    depends_on:
      - db
  
  db:
    image: postgres:14
    environment:
      POSTGRES_DB: task_management
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

**Deploy:**
```bash
docker-compose up -d
docker-compose exec app npx prisma migrate deploy
```

## DNS Configuration

### Understanding DNS

**DNS (Domain Name System)** translates domain names to IP addresses.

```
yourdomain.com → 192.168.1.100
```

Without DNS, users would need to type IP addresses to visit your site.

### Nameservers

**Nameservers** are servers that store DNS records for your domain.

When you buy a domain from GoDaddy, Namecheap, etc., you get default nameservers:
```
ns1.godaddy.com
ns2.godaddy.com
```

You can change nameservers to point to:
- Your hosting provider (Vercel, Netlify)
- A DNS service (Cloudflare, Route 53)

**How to change nameservers:**
1. Go to your domain registrar
2. Find "Nameservers" or "DNS Settings"
3. Change to custom nameservers
4. Enter new nameserver addresses
5. Save (can take 24-48 hours to propagate)

### Domain Mapping

**Option A: A Record (Points to IP)**

Add an A record in your DNS settings:
```
Type: A
Name: @  (or leave blank for root domain)
Value: 192.168.1.100  (your server IP)
TTL: 3600
```

For subdomain:
```
Type: A
Name: app
Value: 192.168.1.100
```

Result: `app.yourdomain.com` → your server

**Option B: CNAME Record (Points to another domain)**

```
Type: CNAME
Name: www
Value: yourdomain.com
TTL: 3600
```

Result: `www.yourdomain.com` → `yourdomain.com`

**For Vercel:**
```
Type: CNAME
Name: @
Value: cname.vercel-dns.com
```

**DNS Propagation:**
Changes can take 5 minutes to 48 hours to take effect globally. Check with:
```bash
nslookup yourdomain.com
dig yourdomain.com
```

## Environment-Specific Configuration

### Development vs Production

**Development:**
- Hot reloading enabled
- Detailed error messages
- Source maps included
- Logging verbose

**Production:**
- Optimized build
- Minified code
- Generic error messages
- Minimal logging

**Config file:** [src/config/env.ts](../src/config/env.ts)

Automatically reads `process.env.NODE_ENV` to determine environment.

### Multiple Environments

Some teams have:
- **Development** - Local machine
- **Staging** - Pre-production testing
- **Production** - Live users

Set different `DATABASE_URL` and `NEXT_PUBLIC_API_URL` for each environment.

## Continuous Deployment (CI/CD)

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: 18
      
      - name: Install dependencies
        run: npm ci
      
      - name: Generate Prisma Client
        run: npx prisma generate
      
      - name: Build
        run: npm run build
      
      - name: Run tests
        run: npm test
      
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

**What this does:**
1. Triggers on push to `main` branch
2. Installs dependencies
3. Builds the app
4. Runs tests
5. Deploys to Vercel

**Result:** Every git push automatically deploys!

## Monitoring & Logging

### Error Tracking

**Recommended tools:**
- Sentry (error tracking)
- LogRocket (session replay)
- Datadog (performance monitoring)

**Setup Sentry:**
```bash
npm install @sentry/nextjs
npx @sentry/wizard -i nextjs
```

### Health Checks

Create an endpoint to verify server status:

**File:** `src/app/api/health/route.ts`
```typescript
export async function GET() {
  // Check database connection
  try {
    await prisma.$queryRaw`SELECT 1`;
    return Response.json({ status: 'ok' });
  } catch (error) {
    return Response.json({ status: 'error' }, { status: 500 });
  }
}
```

Monitor this endpoint with uptime services like:
- UptimeRobot
- Pingdom
- StatusCake

### Application Logs

**View PM2 logs:**
```bash
pm2 logs task-management
pm2 logs task-management --lines 100
```

**View Docker logs:**
```bash
docker-compose logs -f app
```

## Performance Optimization

### Caching Strategy

**Static assets:** Cached by CDN (Vercel automatic)

**API responses:** Add cache headers:
```typescript
return Response.json(data, {
  headers: {
    'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=30'
  }
});
```

**Database queries:** Use Redis for frequently accessed data (not implemented yet).

### Image Optimization

Next.js automatically optimizes images:
```tsx
<Image src="/photo.jpg" width={500} height={300} alt="Photo" />
```

Serves WebP format, lazy loads, responsive sizes.

### Bundle Size

Check what's in your bundle:
```bash
npm install -g @next/bundle-analyzer
ANALYZE=true npm run build
```

Opens visualization of bundle contents. Remove unused dependencies.

## Security Checklist

Production security must-haves:

- [x] HTTPS enabled (SSL certificate)
- [x] Strong JWT_SECRET (32+ characters)
- [x] Environment variables not in git
- [x] Database uses SSL connection
- [x] Passwords hashed with bcrypt
- [x] Input validation on all endpoints
- [x] CORS configured properly
- [ ] Rate limiting (not implemented)
- [ ] SQL injection prevention (Prisma handles this)
- [ ] XSS protection (React handles this)
- [ ] CSRF tokens (consider for forms)

**Additional recommendations:**
- Use Cloudflare for DDoS protection
- Implement rate limiting with `express-rate-limit`
- Add security headers with `helmet`
- Regular dependency updates (`npm audit`)

## Rollback Strategy

If deployment breaks production:

**Vercel:**
Go to Deployments → Click previous deployment → "Promote to Production"

**Self-hosted with PM2:**
```bash
cd /var/www/task-management
git log --oneline  # Find previous commit
git reset --hard <commit-hash>
npm install
npm run build
pm2 restart task-management
```

**Database rollback:**
Restore from backup (always backup before migrations!)

## Scaling Considerations

As your app grows:

**Horizontal scaling:**
- Deploy to multiple servers
- Use load balancer (Nginx, AWS ALB)
- Stateless design (we're already there with JWT)

**Database scaling:**
- Connection pooling (already configured)
- Read replicas for queries
- Partitioning for large tables

**Caching:**
- Redis for session data
- CDN for static assets
- API response caching

**File uploads:**
- Move to S3 or Cloudinary
- Don't store files on server filesystem

## Backup Strategy

### Database Backups

**Automated daily backups:**
```bash
# Cron job: 2 AM daily
0 2 * * * pg_dump -U postgres task_management > /backups/db_$(date +\%Y\%m\%d).sql
```

**Restore from backup:**
```bash
psql -U postgres task_management < /backups/db_20260210.sql
```

**Managed services:**
Most hosting platforms (Railway, Supabase, AWS RDS) have automatic backups. Enable them!

### Code Backups

Your git repository is your backup. Make sure:
- [ ] Code is pushed to GitHub/GitLab
- [ ] Repository is private (contains config files)
- [ ] Multiple team members have access
- [ ] Use git tags for releases

## Cost Optimization

**Vercel Free Tier:**
- 100 GB bandwidth/month
- Unlimited serverless function executions
- Great for small teams

**Database hosting free tiers:**
- Supabase: 500 MB storage
- Railway: $5 credit/month
- Neon: 10 GB storage

**Paid hosting estimates:**
- Vercel Pro: $20/month
- AWS EC2 t3.micro: $8-10/month
- Database (managed): $15-30/month

**Total:** ~$40-60/month for small-medium traffic

## Troubleshooting Deployment Issues

### "MODULE_NOT_FOUND" error
```bash
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Database connection timeout
- Check firewall rules (allow inbound on port 5432)
- Verify `DATABASE_URL` is correct
- Ensure database accepts external connections

### 502 Bad Gateway
- Server not running: `pm2 restart task-management`
- Port mismatch in Nginx config
- Application crashed: `pm2 logs`

### Environment variables not working
- Restart server after changing `.env`
- Variables must be set before build for `NEXT_PUBLIC_*`
- Check variable names (typos)

## Post-Deployment Tasks

After successful deployment:

1. **Test critical flows:**
   - Login
   - Create project
   - Create task
   - Notifications working

2. **Monitor logs** for first 24 hours

3. **Check performance:**
   - Page load times
   - API response times
   - Database query performance

4. **Setup monitoring:**
   - Error tracking (Sentry)
   - Uptime monitoring
   - Performance alerts

5. **Document:**
   - Update README with production URL
   - Note any environment-specific quirks
   - Share credentials with team (securely!)

## Related Documentation

- [SETUP.md](./SETUP.md) - Local development setup
- [INFRASTRUCTURE.md](./INFRASTRUCTURE.md) - AWS services and infrastructure concepts
- [ARCHITECTURE.md](./ARCHITECTURE.md) - System architecture overview
