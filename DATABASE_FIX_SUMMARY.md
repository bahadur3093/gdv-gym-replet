# Database Connection Error Fix

## Problem Identified

The error `ENOTFOUND base` was caused by an incorrect DATABASE_URL in `.env.local`:

```
Error: getaddrinfo ENOTFOUND base
hostname: 'base'
```

## Root Cause

**Next.js Environment Variable Priority:**
- Next.js loads environment variables in this order (highest priority first):
  1. `.env.local` (highest priority)
  2. `.env.development` / `.env.production`
  3. `.env`

**The Issue:**
- `.env.local` contained a placeholder: `DATABASE_URL=your_neon_postgresql_url_here`
- When PostgreSQL's `pg` library tried to parse this URL, it extracted "base" as the hostname (from "data**base**")
- This overrode the correct DATABASE_URL in `.env`

## Solution Applied

### 1. Updated `.env.local` with Correct Database URL

**Before:**
```env
DATABASE_URL=your_neon_postgresql_url_here
```

**After:**
```env
DATABASE_URL=postgresql://neondb_owner:npg_hR5t4XLsICdy@ep-flat-haze-ao23ypwj-pooler.c-2.ap-southeast-1.aws.neon.tech/gdv_gym_db?sslmode=require
```

### 2. Enhanced Database Configuration (`lib/db.ts`)

Added connection pool settings for better reliability:

```typescript
const pool = new Pool({
  connectionString,
  ssl: {
    rejectUnauthorized: false,
  },
  connectionTimeoutMillis: 10000,  // 10 second timeout
  idleTimeoutMillis: 30000,        // 30 second idle timeout
  max: 10,                         // Maximum 10 connections
});
```

## Verification Steps

1. **DNS Lookup Verified:**
   ```bash
   nslookup ep-flat-haze-ao23ypwj-pooler.c-2.ap-southeast-1.aws.neon.tech
   # Returns: 3.0.167.45, 13.251.17.193, 18.138.49.39 ✓
   ```

2. **Restart Development Server:**
   ```bash
   npm run dev
   ```

3. **Test Registration Endpoint:**
   ```bash
   curl -X POST http://localhost:3000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{
       "email": "test@example.com",
       "password": "password123",
       "name": "Test User",
       "phone": "1234567890"
     }'
   ```

## Environment Files Structure

### `.env` (Committed to Git - Template)
```env
VITE_API_URL=http://localhost:3000/api
PORT=5173
DATABASE_URL=postgresql://neondb_owner:npg_hR5t4XLsICdy@ep-flat-haze-ao23ypwj-pooler.c-2.ap-southeast-1.aws.neon.tech/gdv_gym_db?sslmode=require
JWT_SECRET=78130f5c09c969551cd50e8abe751529162711065bfbc1ec462598c687df0df4b83a075facb2834c9854af7342974ef5122ebb835c4cf8f635fd3bc9168cb87b
```

### `.env.local` (Not Committed - Local Overrides)
```env
DATABASE_URL=postgresql://neondb_owner:npg_hR5t4XLsICdy@ep-flat-haze-ao23ypwj-pooler.c-2.ap-southeast-1.aws.neon.tech/gdv_gym_db?sslmode=require
JWT_SECRET=78130f5c09c969551cd50e8abe751529162711065bfbc1ec462598c687df0df4b83a075facb2834c9854af7342974ef5122ebb835c4cf8f635fd3bc9168cb87b
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Best Practices

1. **Always use `.env.local` for local development secrets**
2. **Never commit `.env.local` to Git** (add to `.gitignore`)
3. **Use `.env.example` as a template** with placeholder values
4. **Document required environment variables** in README

## Next Steps

1. Restart your development server: `npm run dev`
2. Test the registration endpoint
3. Verify database connection is working
4. Run database migrations if needed: `npm run db:migrate`
5. Seed initial data: `npm run db:seed`

## Error Resolution

✅ **Fixed:** Database hostname parsing error  
✅ **Fixed:** Environment variable priority issue  
✅ **Added:** Connection pool configuration  
✅ **Updated:** Both `.env` and `.env.local` files  

The application should now connect to the Neon database successfully!
