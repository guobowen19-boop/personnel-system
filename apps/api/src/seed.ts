import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function seed() {
  const passwordHash = await bcrypt.hash('admin123', 10);

  // Create admin user
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      passwordHash,
      role: 'ADMIN',
    },
  });
  console.log('Admin user created:', admin.username);

  // Create default department
  const dept = await prisma.department.upsert({
    where: { name: '南法信消防站' },
    update: {},
    create: { name: '南法信消防站' },
  });
  console.log('Default department created:', dept.name);

  // Create an employee and link to admin
  const existing = await prisma.employee.findUnique({
    where: { employeeCode: 'ADMIN-001' },
  });

  if (!existing) {
    const employee = await prisma.employee.create({
      data: {
        name: '系统管理员',
        employeeCode: 'ADMIN-001',
        departmentId: dept.id,
        position: '系统管理员',
        email: 'admin@example.com',
        hireDate: new Date(),
      },
    });

    await prisma.user.update({
      where: { id: admin.id },
      data: { employeeId: employee.id },
    });

    console.log('Admin employee linked:', employee.name);
  }

  console.log('Seed complete!');
  console.log('Login: admin / admin123');
}

seed()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
