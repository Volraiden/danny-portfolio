/**
 * Database Seed Script
 * 
 * Creates the default admin user, site profile, and sample categories.
 * 
 * SECURITY WARNING: The default credentials are for testing only!
 * Change the admin password immediately after first login in production.
 * 
 * Run with: npx prisma db seed
 */

import bcrypt from 'bcryptjs';
import { PrismaNeon } from '@prisma/adapter-neon';
import { PrismaClient } from '@prisma/client';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is not set');
}
const adapter = new PrismaNeon({ connectionString });
const prisma = new PrismaClient({ adapter } as any);

// Default admin credentials (CHANGE IN PRODUCTION!)
const DEFAULT_ADMIN = {
  email: 'Danielleebuckley@gmail.com',
  password: 'DannyCool2010',
  displayName: 'Daniel Lee Buckley',
  role: 'ADMIN' as const,
};

// Sample categories
const SAMPLE_CATEGORIES = [
  { name: 'Landscape', slug: 'landscape', description: 'Nature and outdoor photography' },
  { name: 'Urban', slug: 'urban', description: 'City and street photography' },
  { name: 'Portrait', slug: 'portrait', description: 'People and portrait photography' },
  { name: 'Nature', slug: 'nature', description: 'Wildlife and nature photography' },
  { name: 'Architecture', slug: 'architecture', description: 'Buildings and architectural details' },
];

// Default site profile
const DEFAULT_PROFILE = {
  heroTitle: 'Daniel Lee Buckley',
  heroSubtitle: 'Software Developer • Photographer',
  bio: "I'm a software developer and photographer passionate about capturing moments and building digital experiences. With a keen eye for detail and a love for clean code, I bridge the gap between technical precision and creative expression.",
  contactEmail: 'Danielleebuckley@gmail.com',
  contactPhone: '+1 (555) 123-4567',
  location: 'New York, USA',
  socials: [
    { name: 'GitHub', url: 'https://github.com', icon: 'github' },
    { name: 'LinkedIn', url: 'https://linkedin.com', icon: 'linkedin' },
    { name: 'Instagram', url: 'https://instagram.com', icon: 'instagram' },
    { name: 'Discord', url: 'https://discord.gg/Au7WmzyTEc', icon: 'discord' },
  ],
  theme: {
    mode: 'light',
    primaryColor: '#2D2D2F',
    accentColor: '#E6E6E8',
  },
};

async function main() {
  console.log('🌱 Starting database seed...\n');

  // Create default admin user
  console.log('👤 Creating default admin user...');
  const passwordHash = await bcrypt.hash(DEFAULT_ADMIN.password, 12);
  
  const admin = await prisma.user.upsert({
    where: { email: DEFAULT_ADMIN.email.toLowerCase() },
    update: {},
    create: {
      email: DEFAULT_ADMIN.email.toLowerCase(),
      passwordHash,
      displayName: DEFAULT_ADMIN.displayName,
      role: DEFAULT_ADMIN.role,
    },
  });
  
  console.log(`   ✓ Admin user created: ${admin.email}`);

  // Create sample categories
  console.log('📁 Creating sample categories...');
  for (const category of SAMPLE_CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    });
    console.log(`   ✓ Category: ${category.name}`);
  }

  // Create/Update Site Profile
  console.log('⚙️  Creating site profile...');
  const profile = await prisma.siteProfile.upsert({
    where: { id: 1 },
    update: {
      socials: DEFAULT_PROFILE.socials,
      theme: DEFAULT_PROFILE.theme,
    },
    create: {
      ...DEFAULT_PROFILE,
      socials: DEFAULT_PROFILE.socials,
      theme: DEFAULT_PROFILE.theme,
      updatedById: admin.id,
    },
  });
  console.log('   ✓ Site profile created');

  console.log('\n✅ Database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
