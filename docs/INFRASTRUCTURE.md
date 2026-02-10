# Infrastructure & AWS Concepts

This document explains infrastructure concepts including DNS, nameservers, domain mapping, and AWS services - all at a conceptual level.

## DNS (Domain Name System)

### What is DNS?

DNS is like a phone book for the internet. It translates human-readable domain names into IP addresses that computers use.

**Example:**
```
You type: www.example.com
DNS translates to: 192.168.1.100
Your browser connects to: 192.168.1.100
```

Without DNS, you'd need to remember IP addresses for every website:
- `142.250.80.46` instead of `google.com`
- `157.240.22.35` instead of `facebook.com`

Not fun.

### How DNS Works (Simplified)

1. **You type a URL** in your browser: `taskapp.com`
2. **Browser checks cache** - Already know this address?
3. **If not, asks DNS resolver** (usually your ISP)
4. **Resolver asks root server** - "Who handles .com domains?"
5. **Root says** - "Ask the .com nameserver"
6. **Resolver asks .com nameserver** - "Where's taskapp.com?"
7. **Nameserver responds** - "IP is 192.168.1.100"
8. **Browser connects** to that IP address

This all happens in milliseconds.

### DNS Record Types

**A Record (Address)**
Points domain to an IPv4 address.
```
taskapp.com → 192.168.1.100
```

**CNAME (Canonical Name)**
Points domain to another domain (alias).
```
www.taskapp.com → taskapp.com
```

**MX Record (Mail Exchange)**
Directs email to mail servers.
```
taskapp.com → mail.taskapp.com
```

**TXT Record**
Stores text information (used for verification, SPF, etc.).

**NS Record (Nameserver)**
Specifies which servers handle DNS queries for your domain.

### DNS Propagation

When you change DNS settings, it takes time to spread globally:
- **Minimum:** 5-10 minutes
- **Average:** 1-4 hours
- **Maximum:** 24-48 hours

Why? DNS records are cached at multiple levels:
- Your browser
- Your computer
- Your ISP
- Intermediate DNS servers

Old cached records need to expire (TTL - Time To Live).

**TTL Example:**
```
taskapp.com  IN  A  192.168.1.100  (TTL: 3600)
```
This record is cached for 3600 seconds (1 hour).

## Nameservers

### What Are Nameservers?

Nameservers are specialized servers that store DNS records for your domain. They answer questions like "What's the IP for taskapp.com?"

**Analogy:**
If DNS is a phone book, nameservers are the companies that print and distribute the phone books.

### How Nameservers Work

When you register a domain (GoDaddy, Namecheap, etc.), you get default nameservers:

**GoDaddy:**
```
ns1.godaddy.com
ns2.godaddy.com
```

**Namecheap:**
```
dns1.registrar-servers.com
dns2.registrar-servers.com
```

These store your DNS records (A records, CNAME, etc.).

### Changing Nameservers

You might change nameservers to use:
- **Cloudflare** - For CDN and DDoS protection
- **AWS Route 53** - For AWS integration
- **Your hosting provider** - For easier management

**Process:**
1. Go to your domain registrar (where you bought the domain)
2. Find "Nameservers" or "Custom DNS"
3. Enter new nameserver addresses
4. Save (wait 24-48 hours for propagation)

**Example - Switching to Cloudflare:**
```
Old: ns1.godaddy.com, ns2.godaddy.com
New: clark.ns.cloudflare.com, erin.ns.cloudflare.com
```

After propagation, all DNS queries go to Cloudflare instead of GoDaddy.

### Why Use Custom Nameservers?

**Cloudflare:**
- Free SSL certificates
- CDN (faster page loads)
- DDoS protection
- Better DNS management interface

**AWS Route 53:**
- Integration with AWS services
- Advanced routing (geolocation, weighted, failover)
- Health checks
- Low latency queries

## Domain Mapping

Domain mapping connects your domain to your server or hosting service.

### Scenario 1: Pointing to an IP Address (VPS)

You have a server at IP `192.168.1.100`.

**In your DNS settings:**
```
Type: A
Name: @  (or leave blank for root domain)
Value: 192.168.1.100
TTL: 3600
```

**Result:**
`taskapp.com` → `192.168.1.100`

**For subdomain:**
```
Type: A
Name: app
Value: 192.168.1.100
```

**Result:**
`app.taskapp.com` → `192.168.1.100`

### Scenario 2: Pointing to Hosting Platform (Vercel, Netlify)

These platforms don't give you a static IP. Use CNAME instead.

**Vercel:**
```
Type: CNAME
Name: @
Value: cname.vercel-dns.com
```

or add their nameservers:
```
ns1.vercel-dns.com
ns2.vercel-dns.com
```

**Netlify:**
```
Type: CNAME
Name: www
Value: <your-site>.netlify.app
```

### Scenario 3: Subdomain for API

Separate your frontend and backend:

**Frontend:**
```
taskapp.com → Vercel (static site)
```

**Backend API:**
```
api.taskapp.com → EC2 instance (192.168.1.100)
```

**DNS records:**
```
@    A     <vercel-ip>
api  A     192.168.1.100
```

### Common Domain Mapping Issues

**"Site can't be reached"**
- DNS not propagated yet (wait)
- Wrong IP address (double-check)
- Server not running (check server status)

**"SSL certificate error"**
- Certificate doesn't match domain
- Need to generate SSL for new domain
- Use Let's Encrypt or Cloudflare

**"www works but root doesn't"**
- Missing A record for `@`
- Add redirect: `@ → www`

## Environment Variables

### What Are Environment Variables?

Settings that change based on where your code runs (dev, staging, production).

**Example:**
```env
# Development
DATABASE_URL="postgresql://localhost:5432/dev_db"
JWT_SECRET="dev-secret"

# Production
DATABASE_URL="postgresql://prod-server:5432/prod_db"
JWT_SECRET="super-secure-random-string-9a8b7c6d"
```

Same code, different configuration.

### Why Use Them?

**Security:**
Don't hardcode secrets in code (gets committed to git).

**Flexibility:**
Change settings without redeploying code.

**Multiple environments:**
One codebase, different configs for dev/staging/prod.

### Common Variables

**Database:**
```env
DATABASE_URL="postgresql://user:pass@host:5432/dbname"
```

**Authentication:**
```env
JWT_SECRET="your-secret-key"
TOKEN_EXPIRY="7d"
```

**APIs:**
```env
STRIPE_API_KEY="sk_test_..."
SENDGRID_API_KEY="SG...."
```

**Feature flags:**
```env
ENABLE_NEW_FEATURE="true"
DEBUG_MODE="false"
```

### Setting Environment Variables

**Local (.env file):**
```bash
# .env
DATABASE_URL="postgresql://localhost/mydb"
```

**Vercel (dashboard):**
Settings → Environment Variables → Add

**AWS (EC2):**
```bash
export DATABASE_URL="postgresql://..."
# Or add to ~/.bashrc for persistence
```

**Docker:**
```yaml
environment:
  - DATABASE_URL=${DATABASE_URL}
```

### NEXT_PUBLIC_ Prefix

In Next.js, variables exposed to the browser need this prefix:

```env
NEXT_PUBLIC_API_URL="https://api.taskapp.com"
```

Without prefix, only available on server-side.

## AWS Services Overview

AWS (Amazon Web Services) provides cloud infrastructure. Here's what you'd use:

### EC2 (Elastic Compute Cloud)

**What:** Virtual servers in the cloud.

**Think of it as:** Renting a computer that's always on, connected to the internet.

**Use case:**
- Run your Next.js application
- Host your API server
- Run background jobs

**Example setup:**
1. Launch EC2 instance (t3.micro = $8/month)
2. Install Node.js, PostgreSQL, Nginx
3. Deploy your code
4. Point domain to EC2 IP address

**Instance types:**
- **t3.micro** - 1 GB RAM, good for small apps
- **t3.small** - 2 GB RAM, moderate traffic
- **t3.medium** - 4 GB RAM, higher traffic

**Pricing:**
Pay by the hour. Stop the instance when not needed.

**Benefits:**
- Full control (root access)
- Can install anything
- Scalable (upgrade instance type anytime)

**Drawbacks:**
- You manage everything (updates, security, backups)
- Need Linux knowledge
- More work than serverless

### RDS (Relational Database Service)

**What:** Managed PostgreSQL, MySQL, or other databases.

**Think of it as:** Database hosting where AWS handles backups, updates, and maintenance.

**Use case:**
Instead of running PostgreSQL on your EC2, use RDS.

**What AWS handles:**
- Automatic backups (point-in-time recovery)
- Software updates
- High availability (Multi-AZ)
- Monitoring
- Scaling

**What you do:**
- Create tables
- Run queries
- Manage data

**Example setup:**
1. Create RDS PostgreSQL instance
2. Choose instance size (db.t3.micro)
3. Get connection URL: `postgres://user:pass@rds-endpoint:5432/db`
4. Use in your `DATABASE_URL`

**Pricing:**
- **db.t3.micro** - ~$15/month (single AZ)
- **db.t3.small** - ~$30/month
- Storage: ~$0.10/GB per month

**Benefits:**
- Automated backups
- Easy to restore
- High availability options
- Monitoring included
- Less maintenance

**Alternatives:**
- Supabase (PostgreSQL with extra features)
- Railway (simpler, good for small projects)
- PlanetScale (MySQL)

### S3 (Simple Storage Service)

**What:** Object storage for files.

**Think of it as:** Dropbox, but for your application's files.

**Use case:**
- User profile pictures
- Document uploads
- Task attachments
- Backup files
- Static assets (images, PDFs)

**How it works:**
1. Create S3 bucket (like a folder)
2. Upload files via API
3. Get URL to access file
4. Files served globally via CloudFront CDN

**Example in task app:**
```typescript
// Upload task attachment
const uploadFile = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await fetch('/api/upload', {
    method: 'POST',
    body: formData
  });
  
  // API backend uploads to S3
  // Returns URL: https://bucket.s3.amazonaws.com/file.pdf
  const { url } = await response.json();
  
  // Save URL to database
  await saveAttachment({ taskId, url });
};
```

**Pricing:**
- Storage: $0.023/GB per month
- Requests: $0.0004 per 1,000 GET requests
- Data transfer: First 100 GB free, then ~$0.09/GB

**Example cost:**
- 10 GB storage + 100k requests/month = ~$0.50

**Benefits:**
- Unlimited storage
- High durability (99.999999999%)
- Global CDN with CloudFront
- Access control (IAM)
- Versioning (keep old versions)

**Setup:**
1. Create S3 bucket
2. Set bucket policy (public or private)
3. Get AWS credentials (access key + secret)
4. Use AWS SDK to upload files

**Code example:**
```typescript
import AWS from 'aws-sdk';

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY,
  secretAccessKey: process.env.AWS_SECRET_KEY
});

const uploadToS3 = async (file, key) => {
  return s3.upload({
    Bucket: 'my-task-app-uploads',
    Key: key,
    Body: file,
    ACL: 'public-read'
  }).promise();
};
```

### Other Useful AWS Services

**CloudFront (CDN)**
- Caches your content globally
- Faster page loads for users worldwide
- Works with S3 for static assets

**Route 53 (DNS)**
- Manages your domain's DNS
- Advanced routing (geolocation, failover)
- Health checks for high availability

**IAM (Identity and Access Management)**
- Create users for your team
- Set permissions (who can access what)
- API keys for programmatic access

**CloudWatch (Monitoring)**
- View logs from EC2, Lambda
- Set alerts (CPU > 80%, errors > 10)
- Dashboards for metrics

**Elastic Load Balancer**
- Distributes traffic across multiple EC2 instances
- Auto-scaling (add servers when busy)
- High availability

## Infrastructure Architecture Example

**Small app (starter):**
```
User
  ↓
Vercel (Frontend + API)
  ↓
Supabase (Database)
```
Cost: ~$0-20/month

**Medium app:**
```
User
  ↓
Cloudflare (DNS + CDN)
  ↓
EC2 (Application Server)
  ↓
RDS (Database)
  ↓
S3 (File Storage)
```
Cost: ~$50-100/month

**Large app (scaled):**
```
User
  ↓
CloudFront (CDN)
  ↓
Load Balancer
  ↓
EC2 Instances (x3, auto-scaled)
  ↓
RDS Multi-AZ (High availability)
  ↓
ElastiCache (Redis for caching)
  ↓
S3 (Files)
```
Cost: ~$300-500/month

## Choosing Infrastructure

### Serverless (Vercel, Netlify)
**Best for:** Small teams, rapid development
**Pros:** Easy, auto-scaling, cheap
**Cons:** Less control, vendor lock-in

### VPS (DigitalOcean, Linode)
**Best for:** Full control, predictable pricing
**Pros:** One monthly price, root access
**Cons:** You manage everything

### AWS/Cloud (EC2, RDS)
**Best for:** Scale, enterprise features
**Pros:** Powerful, scalable, enterprise-ready
**Cons:** Complexity, can get expensive

### For Our Task Management App:

**Starting out:**
→ Vercel + Railway (database)
$0-10/month

**Growing:**
→ Vercel or EC2 + RDS + S3
$30-60/month

**Scaling:**
→ Multiple EC2 + RDS Multi-AZ + CloudFront + Load Balancer
$200+/month

## Infrastructure as Code

Instead of clicking through AWS console, define infrastructure in code:

**Terraform example:**
```hcl
resource "aws_instance" "app_server" {
  ami           = "ami-0c55b159cbfafe1f0"
  instance_type = "t3.micro"
  
  tags = {
    Name = "task-app-server"
  }
}

resource "aws_db_instance" "database" {
  engine         = "postgres"
  instance_class = "db.t3.micro"
  allocated_storage = 20
}
```

Run `terraform apply` to create everything.

**Benefits:**
- Version controlled infrastructure
- Reproducible (create identical staging/prod)
- Documentation (code shows what exists)

## Security Best Practices

**Network:**
- Use VPC (Virtual Private Cloud)
- Security groups (firewall rules)
- Only expose necessary ports (80, 443)

**Access:**
- Use IAM roles (not root credentials)
- Principle of least privilege
- Multi-factor authentication

**Data:**
- Encrypt at rest (RDS encryption)
- Encrypt in transit (SSL/TLS)
- Regular backups

**Application:**
- Keep dependencies updated
- Use environment variables for secrets
- Input validation
- Rate limiting

## Monitoring & Alerts

### What to Monitor

**Server metrics:**
- CPU usage
- Memory usage
- Disk space
- Network traffic

**Application metrics:**
- Error rate
- Response time
- Request count
- Database queries

**Business metrics:**
- Active users
- Tasks created
- API usage

### Tools

**Free:**
- AWS CloudWatch
- Vercel Analytics
- Uptime Robot (monitoring)

**Paid:**
- Datadog (comprehensive)
- New Relic (APM)
- Sentry (error tracking)

## Cost Estimation

**Task Management App (100 users):**

| Service | Details | Monthly Cost |
|---------|---------|--------------|
| Vercel | Hosting + CDN | $0 (free tier) |
| Railway | PostgreSQL DB | $5 |
| Domain | .com domain | $1 |
| **Total** | | **~$6** |

**Mid-size (1,000 users):**

| Service | Details | Monthly Cost |
|---------|---------|--------------|
| EC2 t3.small | App server | $17 |
| RDS db.t3.micro | Database | $15 |
| S3 | 50 GB storage | $2 |
| Domain + SSL | | $1 |
| **Total** | | **~$35** |

**Large scale (10,000 users):**

| Service | Details | Monthly Cost |
|---------|---------|--------------|
| EC2 (x3) + Load Balancer | Scaled servers | $100 |
| RDS db.t3.small Multi-AZ | HA database | $60 |
| S3 + CloudFront | File storage + CDN | $20 |
| ElastiCache | Redis caching | $15 |
| Monitoring | Datadog | $15 |
| **Total** | | **~$210** |

## Summary

**DNS:** Translates domains to IP addresses
**Nameservers:** Store and serve DNS records
**Domain Mapping:** Connect your domain to your server
**Environment Variables:** Configuration that changes per environment

**AWS EC2:** Virtual servers (like renting a computer)
**AWS RDS:** Managed database (less maintenance)
**AWS S3:** File storage (images, uploads, backups)

**Start simple:** Vercel + managed database
**Scale up:** Add EC2, RDS, S3 as you grow
**Monitor everything:** Know when things break

## Related Documentation

- [DEPLOYMENT.md](./DEPLOYMENT.md) - How to actually deploy
- [SETUP.md](./SETUP.md) - Running locally
- [ARCHITECTURE.md](./ARCHITECTURE.md) - System design
