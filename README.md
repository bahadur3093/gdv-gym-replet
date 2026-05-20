# Green Palms Gym Management System

A comprehensive gym management system built with Next.js 15, featuring member management, gym check-in/check-out tracking, AI-powered session planning, and maintenance payment tracking.

## Features

- **Authentication**: Secure login and registration with JWT
- **Dashboard**: Overview of gym statistics and member activity
- **Gym Tracker**: Real-time check-in/check-out system
- **AI Session Planner**: Generate personalized workout plans
- **Maintenance Tracking**: Monthly payment management
- **PostgreSQL Database**: Powered by Neon serverless PostgreSQL

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **UI**: React 18 + Tailwind CSS + Radix UI
- **State Management**: TanStack Query (React Query)
- **Database**: PostgreSQL (Neon)
- **Authentication**: JWT + bcrypt
- **TypeScript**: Full type safety

## Getting Started

### Prerequisites

- Node.js 18+ 
- PostgreSQL database (Neon recommended)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   Update the `.env.local` file with your database credentials:
   ```
   DATABASE_URL=your_neon_postgresql_url
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

4. Run database migrations:
   ```bash
   npm run db:migrate
   ```

5. (Optional) Seed the database with demo data:
   ```bash
   npm run db:seed
   ```
   This creates a demo user: `demo@gym.com` / `demo123`

6. Start the development server:
   ```bash
   npm run dev
   ```

7. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   │   ├── auth/         # Authentication endpoints
│   │   ├── dashboard/    # Dashboard stats
│   │   ├── gym/          # Gym check-in/out
│   │   ├── maintenance/  # Payment tracking
│   │   └── sessions/     # Workout sessions
│   ├── login/            # Login page
│   ├── dashboard/        # Dashboard page
│   ├── gym/              # Gym tracker page
│   ├── maintenance/      # Maintenance page
│   └── session-planner/  # Session planner page
├── components/            # React components
│   └── ui/               # Shadcn UI components
├── hooks/                # Custom React hooks
├── lib/                  # Utility functions
└── scripts/              # Database migration scripts
```

## API Routes

- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/dashboard/stats` - Dashboard statistics
- `GET /api/gym/entries/today` - Today's gym entries
- `POST /api/gym/check-in` - Check into gym
- `POST /api/gym/check-out` - Check out of gym
- `GET /api/maintenance/payments` - Get payment history
- `POST /api/maintenance/pay` - Record payment
- `GET /api/sessions` - Get workout sessions
- `POST /api/sessions` - Create workout session
- `POST /api/sessions/generate` - AI-generate workout

## Database Schema

The application uses PostgreSQL with the following main tables:
- `users` - User accounts
- `gym_entries` - Check-in/check-out records
- `maintenance_payments` - Monthly payment tracking
- `workout_sessions` - Saved workout plans

## Migration from Vite

This project was successfully migrated from a Vite + React setup to Next.js 15:
- Converted all pages to Next.js App Router
- Migrated Express API routes to Next.js API routes
- Consolidated separate frontend and backend into single Next.js app
- Maintained all existing functionality with improved performance

## License

MIT