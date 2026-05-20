import { Pool } from 'pg';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

if (!process.env.DATABASE_URL) {
  console.error('❌ DATABASE_URL environment variable is not set');
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

async function seedDatabase() {
  console.log('🌱 Starting database seeding...\n');

  try {
    // Create demo user
    const hashedPassword = await bcrypt.hash('demo123', 10);
    
    const userResult = await pool.query(
      `INSERT INTO users (email, password, name, phone, membership_type, membership_start_date, membership_end_date)
       VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP + INTERVAL '1 year')
       ON CONFLICT (email) DO NOTHING
       RETURNING id`,
      ['demo@gym.com', hashedPassword, 'Demo User', '1234567890', 'yearly']
    );

    console.log('✅ Demo user created (email: demo@gym.com, password: demo123)');

    // Seed equipment
    await pool.query(`
      INSERT INTO equipment (name, category, quantity, status)
      VALUES 
        ('Treadmill', 'Cardio', 5, 'available'),
        ('Elliptical', 'Cardio', 3, 'available'),
        ('Stationary Bike', 'Cardio', 4, 'available'),
        ('Bench Press', 'Strength', 2, 'available'),
        ('Squat Rack', 'Strength', 2, 'available'),
        ('Dumbbells Set', 'Strength', 10, 'available'),
        ('Leg Press', 'Strength', 1, 'available'),
        ('Cable Machine', 'Strength', 2, 'available'),
        ('Rowing Machine', 'Cardio', 2, 'available'),
        ('Pull-up Bar', 'Strength', 3, 'available')
      ON CONFLICT DO NOTHING
    `);

    console.log('✅ Equipment seeded');

    console.log('\n🎉 Database seeding completed successfully!');
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seedDatabase();