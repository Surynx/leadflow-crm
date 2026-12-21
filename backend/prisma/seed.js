import 'dotenv/config';
import { prisma } from '../src/config/prisma.js';
import { hashPassword } from '../src/utils/password.js';
import { ROLES } from '../src/constants/roles.js';

const seedUsers = async () => {
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@leadflow.com';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@123';
  const staffEmail = process.env.SEED_STAFF_EMAIL || 'staff@leadflow.com';
  const staffPassword = process.env.SEED_STAFF_PASSWORD || 'Staff@123';

  const adminPasswordHash = await hashPassword(adminPassword);
  const staffPasswordHash = await hashPassword(staffPassword);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: 'Admin User',
      email: adminEmail,
      passwordHash: adminPasswordHash,
      role: ROLES.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { email: staffEmail },
    update: {},
    create: {
      name: 'Staff User',
      email: staffEmail,
      passwordHash: staffPasswordHash,
      role: ROLES.STAFF,
    },
  });

  console.log('Seed completed: Admin and Staff accounts ready.');
};

seedUsers()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
