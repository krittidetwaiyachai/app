import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('password', 10);

  // Departments
  const departmentData = [
    { name: 'ซ่อมบำรุง/วิศวกรรม' },
    { name: 'สิ่งแวดล้อม/สุขาภิบาล' },
    { name: 'รักษาความปลอดภัย' },
    { name: 'IT/ระบบ' },
    { name: 'การเงิน/บัญชี' },
    { name: 'บริการลูกบ้าน/ทั่วไป' },
  ];

  const departments = {} as Record<string, string>;
  for (const dept of departmentData) {
    const record = await prisma.department.upsert({
      where: { name: dept.name },
      update: {},
      create: dept,
    });
    departments[dept.name] = record.id;
  }

  // Admin (เบอร์เดิม)
  await prisma.user.upsert({
    where: { phoneNumber: '0811111111' },
    update: {
      name: 'Admin',
    },
    create: {
      email: 'admin@example.com',
      phoneNumber: '0811111111',
      name: 'Admin',
      passwordHash,
      role: Role.ADMIN,
    },
  });

  // Officer วิศวกรรม (เบอร์เดิม)
  await prisma.user.upsert({
    where: { phoneNumber: '0822222222' },
    update: {
      name: 'Officer วิศวกรรม',
      departmentId: departments['ซ่อมบำรุง/วิศวกรรม'],
    },
    create: {
      email: 'officer.eng.old@example.com',
      phoneNumber: '0822222222',
      name: 'Officer วิศวกรรม',
      passwordHash,
      role: Role.OFFICER,
      departmentId: departments['ซ่อมบำรุง/วิศวกรรม'],
    },
  });

  const deptUsers = [
    {
      email: 'officer.eng@example.com',
      phoneNumber: '0844444444',
      name: 'Officer วิศวกรรม',
      department: 'ซ่อมบำรุง/วิศวกรรม',
    },
    {
      email: 'officer.env@example.com',
      phoneNumber: '0855555555',
      name: 'Officer สิ่งแวดล้อม',
      department: 'สิ่งแวดล้อม/สุขาภิบาล',
    },
    {
      email: 'officer.sec@example.com',
      phoneNumber: '0866666666',
      name: 'Officer รปภ.',
      department: 'รักษาความปลอดภัย',
    },
    {
      email: 'officer.it@example.com',
      phoneNumber: '0877777777',
      name: 'Officer IT',
      department: 'IT/ระบบ',
    },
    {
      email: 'officer.acc@example.com',
      phoneNumber: '0888888888',
      name: 'Officer การเงิน',
      department: 'การเงิน/บัญชี',
    },
    {
      email: 'officer.service@example.com',
      phoneNumber: '0899999999',
      name: 'Officer บริการลูกบ้าน',
      department: 'บริการลูกบ้าน/ทั่วไป',
    },
  ];

  for (const u of deptUsers) {
    await prisma.user.upsert({
      where: { phoneNumber: u.phoneNumber },
      update: { departmentId: departments[u.department] },
      create: {
        email: u.email,
        phoneNumber: u.phoneNumber,
        name: u.name,
        passwordHash,
        role: Role.OFFICER,
        departmentId: departments[u.department],
      },
    });
  }

  // Resident (เบอร์เดิม)
  const resident = await prisma.user.upsert({
    where: { phoneNumber: '0833333333' },
    update: {
      name: 'Resident',
    },
    create: {
      email: 'resident@example.com',
      phoneNumber: '0833333333',
      name: 'Resident',
      passwordHash,
      role: Role.RESIDENT,
    },
  });

  // เพิ่ม Residents พร้อม projectId สำหรับโครงการตัวอย่าง
  const sampleProjects = [
    'โครงการเดอะพาวิลเลียน',
    'โครงการเดอะคริสตัล',
    'โครงการเดอะเลอามัน',
    'โครงการเดอะลักซ์',
    'โครงการเดอะพรอมเมนาด์',
    'โครงการเดอะวอล์ค',
    'โครงการเดอะปาร์ค',
    'โครงการเดอะโซน',
  ];

  for (let i = 0; i < sampleProjects.length; i++) {
    const projectName = sampleProjects[i];
    const phoneNumber = `0900000${String(i + 10).padStart(2, '0')}`;
    await prisma.user.upsert({
      where: { phoneNumber },
      update: {
        projectId: projectName,
      },
      create: {
        email: `resident.project${i + 1}@example.com`,
        phoneNumber,
        name: `Resident ${projectName}`,
        passwordHash,
        role: Role.RESIDENT,
        projectId: projectName,
      },
    });
  }

  console.log(`Added ${sampleProjects.length} sample projects to database`);

  // Categories
  const categories = [
    { name: 'เสียงดัง', description: 'การรบกวนจากเสียง', department: 'สิ่งแวดล้อม/สุขาภิบาล' },
    { name: 'ขยะ', description: 'การจัดการขยะและความสะอาด', department: 'สิ่งแวดล้อม/สุขาภิบาล' },
    { name: 'สุขาภิบาล', description: 'ระบบระบายน้ำและสุขอนามัย', department: 'สิ่งแวดล้อม/สุขาภิบาล' },
    { name: 'น้ำขัง', description: 'ปัญหาน้ำท่วมขัง', department: 'สิ่งแวดล้อม/สุขาภิบาล' },
    { name: 'ความปลอดภัย', description: 'ความปลอดภัยในชีวิตและทรัพย์สิน', department: 'รักษาความปลอดภัย' },
    { name: 'ไฟฟ้า/ประปา', description: 'สาธารณูปโภคพื้นฐาน', department: 'ซ่อมบำรุง/วิศวกรรม' },
    { name: 'จราจร', description: 'ปัญหาการจราจรและทางเท้า', department: 'ซ่อมบำรุง/วิศวกรรม' },
    { name: 'อินเทอร์เน็ต', description: 'ปัญหาอินเทอร์เน็ตและเครือข่าย', department: 'IT/ระบบ' },
    { name: 'อื่นๆ', description: 'เรื่องร้องเรียนอื่นๆ', department: 'บริการลูกบ้าน/ทั่วไป' },
  ];

  for (const cat of categories) {
    const existing = await prisma.complaintCategory.findFirst({ where: { name: cat.name } });
    if (!existing) {
      await prisma.complaintCategory.create({
        data: {
          name: cat.name,
          description: cat.description,
          departmentId: cat.department ? departments[cat.department] : undefined,
        },
      });
    } else if (!existing.departmentId && cat.department) {
      await prisma.complaintCategory.update({
        where: { id: existing.id },
        data: { departmentId: departments[cat.department] },
      });
    }
  }

  console.log('Seed data created: Users and Categories');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
