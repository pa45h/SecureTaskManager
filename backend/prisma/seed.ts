import dotenv from 'dotenv';
import { PrismaClient, Role } from '@prisma/client';
import { hashPassword } from '../src/utils/password';

dotenv.config();

const prisma = new PrismaClient();

async function main() {
  const adminEmail = 'admin@demo.com';
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });

  if (!existingAdmin) {
    await prisma.user.create({
      data: {
        name: 'Admin User',
        email: adminEmail,
        passwordHash: await hashPassword('Admin123!'),
        role: Role.ADMIN
      }
    });
  }
}

main()
  .catch(async (error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
