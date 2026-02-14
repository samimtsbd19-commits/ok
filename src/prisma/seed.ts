/**
 * SKYNITY - Database Seed Script
 * Creates default admin user and sample data
 */

import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // Check if admin already exists
  const existingAdmin = await prisma.user.findUnique({
    where: { email: 'admin@skynity.com' }
  })

  if (existingAdmin) {
    console.log('⚠️  Admin user already exists. Skipping seed.')
    return
  }

  // Create default admin user
  const hashedPassword = await bcrypt.hash('admin123456', 12)

  const admin = await prisma.user.create({
    data: {
      name: 'SKYNITY Admin',
      email: 'admin@skynity.com',
      password: hashedPassword,
      role: 'ADMIN',
      status: 'ACTIVE',
      emailVerified: new Date(),
      image: '/images/avatars/1.png',
      phone: '+880 1234567890',
      bio: 'System Administrator'
    }
  })

  console.log('✅ Admin user created:')
  console.log('   Email: admin@skynity.com')
  console.log('   Password: admin123456')
  console.log('   Role: ADMIN')
  console.log('')

  // Create sample users
  const demoPassword = await bcrypt.hash('demo123456', 12)

  const user1 = await prisma.user.create({
    data: {
      name: 'John Doe',
      email: 'john@example.com',
      password: demoPassword,
      role: 'USER',
      status: 'ACTIVE',
      emailVerified: new Date(),
      image: '/images/avatars/2.png',
      phone: '+880 1987654321',
      bio: 'Regular user'
    }
  })

  const moderator = await prisma.user.create({
    data: {
      name: 'Jane Smith',
      email: 'jane@example.com',
      password: demoPassword,
      role: 'MODERATOR',
      status: 'ACTIVE',
      emailVerified: new Date(),
      image: '/images/avatars/3.png',
      phone: '+880 1122334455',
      bio: 'Content moderator'
    }
  })

  console.log('✅ Sample users created:')
  console.log('   - john@example.com (USER) - password: demo123456')
  console.log('   - jane@example.com (MODERATOR) - password: demo123456')
  console.log('')

  console.log('🎉 Database seed completed successfully!')
  console.log('')
  console.log('📝 Login credentials:')
  console.log('   Admin: admin@skynity.com / admin123456')
  console.log('   User: john@example.com / demo123456')
  console.log('   Moderator: jane@example.com / demo123456')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
