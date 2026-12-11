import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const faculty = await prisma.user.upsert({
    where: { email: "faculty@iskocentral.local" },
    update: {},
    create: {
      name: "Demo Faculty",
      email: "faculty@iskocentral.local",
      role: "FACULTY",
      passwordHash: await bcrypt.hash("Faculty123!", 12)
    }
  });
  const student = await prisma.user.upsert({
    where: { email: "student@iskocentral.local" },
    update: {},
    create: {
      name: "Demo Student",
      email: "student@iskocentral.local",
      role: "STUDENT",
      passwordHash: await bcrypt.hash("Student123!", 12)
    }
  });
  const course = await prisma.course.upsert({
    where: { courseCode: "IT-PM301" },
    update: {},
    create: {
      courseCode: "IT-PM301",
      courseName: "Project Management",
      description: "A project management course demonstrating approved LMS deliverables.",
      facultyId: faculty.id
    }
  });
  await prisma.enrollment.upsert({
    where: { courseId_studentId: { courseId: course.id, studentId: student.id } },
    update: {},
    create: { courseId: course.id, studentId: student.id }
  });
  const demoAssignment = await prisma.assignment.findFirst({
    where: { courseId: course.id, title: "Project Charter Submission" }
  });
  if (!demoAssignment) {
    await prisma.assignment.create({
      data: {
        courseId: course.id,
        facultyId: faculty.id,
        title: "Project Charter Submission",
        description: "Submit the approved project charter for the course team project.",
        dueDate: new Date("2026-12-15T23:59:00Z")
      }
    });
  }
  console.log("Seed complete");
}

main().finally(() => prisma.$disconnect());
