import "dotenv/config";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const uploadsDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../uploads");

const demoCourses = [
  {
    courseCode: "IT-PM301",
    courseName: "Project Management",
    description: "Plan project work, communicate scope, and keep deliverables aligned with documented progress.",
    materials: [
      { title: "Course orientation and weekly workflow", fileName: "pm-course-orientation.txt", description: "A quick guide to the course workspace and project routine.", content: "PROJECT MANAGEMENT — COURSE ORIENTATION\n\nUse this course space to find learning resources and assignment instructions.\n\nWeekly routine:\n1. Review the current topic and course resources.\n2. Check assignment instructions and deadlines.\n3. Keep project decisions and status evidence organized.\n4. Confirm a submission is recorded after uploading.\n\nThis sample handout is for the IskoCentral demonstration." },
      { title: "Project charter planning guide", fileName: "pm-charter-guide.txt", description: "Prompts for defining project purpose, objectives, scope, and stakeholders.", content: "PROJECT CHARTER PLANNING GUIDE\n\nA concise charter should identify:\n- The project purpose and measurable objectives\n- The intended users and stakeholders\n- The scope and explicit exclusions\n- Major deliverables and assumptions\n- Key risks, constraints, and approval needs\n\nWrite so a reader can tell what the project will and will not deliver." },
      { title: "Risk register starter", fileName: "pm-risk-register.txt", description: "A starter checklist for identifying and responding to project risks.", content: "RISK REGISTER STARTER\n\nFor each risk, record:\n- A clear cause-event-effect statement\n- Likelihood and impact using the team's agreed scale\n- A named owner\n- A practical prevention or response action\n- A review date and current status\n\nReview risks regularly and update the evidence when conditions change." }
    ],
    assignments: [
      { title: "Project Charter Submission", description: "Prepare a concise charter for your team project. Include the purpose, measurable objectives, in-scope and out-of-scope work, stakeholders, assumptions, and approval needs. Submit one readable document.", daysUntilDue: 5, sampleSubmission: true },
      { title: "Risk Register and Response Plan", description: "Identify at least five project risks. For each, describe the cause and possible effect, assess likelihood and impact using one consistent scale, assign an owner, and propose a response.", daysUntilDue: 12 }
    ]
  },
  {
    courseCode: "IT-WD302",
    courseName: "Web Application Development",
    description: "Explore accessible interface structure, responsive layouts, and the development workflow for web applications.",
    materials: [
      { title: "Responsive interface checklist", fileName: "web-responsive-checklist.txt", description: "Practical checks for readable and usable pages across screen sizes.", content: "RESPONSIVE INTERFACE CHECKLIST\n\n- Use a readable content width and clear heading hierarchy.\n- Check navigation and forms at narrow and wide viewport sizes.\n- Keep labels visible and buttons easy to identify.\n- Provide useful empty, loading, success, and error states.\n- Use semantic elements and keyboard-accessible controls." },
      { title: "Accessible form patterns", fileName: "web-accessible-forms.txt", description: "A short guide to labels, validation messages, and keyboard-friendly forms.", content: "ACCESSIBLE FORM PATTERNS\n\n- Pair each control with a visible label.\n- Explain required formats before submission.\n- Put actionable validation messages near the form.\n- Preserve entered values when a request fails.\n- Ensure controls can be used with a keyboard and have visible focus." }
    ],
    assignments: [
      { title: "Course Workspace Wireframe", description: "Create a low-fidelity wireframe for a course page. Show the course identity, learning resources, assignment list, and a clear navigation path. Add a short note explaining your information hierarchy.", daysUntilDue: 8 },
      { title: "Accessible Form Review", description: "Review a registration or submission form. Document its labels, keyboard flow, validation feedback, and two improvements that would make it easier to use.", daysUntilDue: 16 }
    ]
  },
  {
    courseCode: "IT-DB303",
    courseName: "Database Management Systems",
    description: "Practice relational data modeling, referential integrity, and clear documentation of database structures.",
    materials: [
      { title: "Relational design quick reference", fileName: "db-relational-design.txt", description: "A compact overview of entities, keys, and relationship design.", content: "RELATIONAL DESIGN QUICK REFERENCE\n\n- Give each entity a stable primary key.\n- Store facts once and relate records through foreign keys.\n- Add uniqueness constraints for real-world identifiers.\n- Define how dependent records behave when a parent is deleted.\n- Check that the schema supports the queries required by the approved scope." },
      { title: "Data dictionary worksheet", fileName: "db-data-dictionary.txt", description: "A worksheet outline for documenting tables and fields.", content: "DATA DICTIONARY WORKSHEET\n\nFor every table, document its purpose. For every field, record:\n- Name and data type\n- Required or optional status\n- Primary or foreign key relationship\n- Allowed values or validation rules\n- Any privacy or retention consideration\n\nKeep the dictionary aligned with the actual schema." }
    ],
    assignments: [
      { title: "Course Database ERD", description: "Draw an entity-relationship diagram for a small course workspace. Include users, courses, enrollments, materials, assignments, and submissions. Mark keys and cardinalities; do not include grade entities for this prototype.", daysUntilDue: 10 },
      { title: "Relational Integrity Notes", description: "Explain the purpose of primary keys, foreign keys, and unique constraints in your proposed schema. Include one example of a duplicate record the constraints should prevent.", daysUntilDue: 19 }
    ]
  },
  {
    courseCode: "IT-SAD304",
    courseName: "Systems Analysis and Design",
    description: "Translate user needs into clear requirements and communicate system behavior with focused analysis artifacts.",
    materials: [
      { title: "Interview planning prompts", fileName: "sad-interview-prompts.txt", description: "Prompts for preparing user interviews and recording evidence.", content: "INTERVIEW PLANNING PROMPTS\n\nBefore an interview, define what decision the evidence should inform.\nAsk open questions about:\n- Current tasks and pain points\n- Information users need and when they need it\n- Exceptions and access boundaries\n- How users know a task is complete\n\nSeparate direct observations from assumptions." },
      { title: "Use-case writing guide", fileName: "sad-use-case-guide.txt", description: "A short structure for documenting actor goals and system responses.", content: "USE-CASE WRITING GUIDE\n\nA useful use case identifies:\n- An actor and their goal\n- Preconditions\n- The main success flow\n- Important alternate or error flows\n- The observable outcome\n\nKeep each step focused on actor intent and system response." }
    ],
    assignments: [
      { title: "Student and Faculty Use Cases", description: "Document one student use case and one faculty use case for accessing course resources or posting assignments. Include main steps and one relevant alternate flow for each.", daysUntilDue: 14 },
      { title: "Requirements Traceability Note", description: "Choose three user requirements and map each to a visible interface element or backend behavior. Mark any requirement that still needs verification.", daysUntilDue: 23 }
    ]
  }
];

function dueDateIn(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(23, 59, 0, 0);
  return date;
}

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

  fs.mkdirSync(uploadsDirectory, { recursive: true });
  const seededAssignments = [];
  for (const definition of demoCourses) {
    const course = await prisma.course.upsert({
      where: { courseCode: definition.courseCode },
      update: { courseName: definition.courseName, description: definition.description, facultyId: faculty.id },
      create: {
        courseCode: definition.courseCode,
        courseName: definition.courseName,
        description: definition.description,
        facultyId: faculty.id
      }
    });
    await prisma.enrollment.upsert({
      where: { courseId_studentId: { courseId: course.id, studentId: student.id } },
      update: {},
      create: { courseId: course.id, studentId: student.id }
    });

    for (const material of definition.materials) {
      const filePath = path.join(uploadsDirectory, material.fileName);
      fs.writeFileSync(filePath, `${material.content}\n`, "utf8");
      const existing = await prisma.material.findFirst({
        where: { courseId: course.id, title: material.title }
      });
      const data = {
        courseId: course.id,
        uploadedBy: faculty.id,
        title: material.title,
        description: material.description,
        filePath,
        fileName: material.fileName
      };
      if (existing) {
        await prisma.material.update({ where: { id: existing.id }, data });
      } else {
        await prisma.material.create({ data });
      }
    }

    for (const definitionAssignment of definition.assignments) {
      const existing = await prisma.assignment.findFirst({
        where: { courseId: course.id, title: definitionAssignment.title }
      });
      const data = {
        courseId: course.id,
        facultyId: faculty.id,
        title: definitionAssignment.title,
        description: definitionAssignment.description,
        dueDate: dueDateIn(definitionAssignment.daysUntilDue)
      };
      const assignment = existing
        ? await prisma.assignment.update({ where: { id: existing.id }, data })
        : await prisma.assignment.create({ data });
      seededAssignments.push({ ...assignment, sampleSubmission: definitionAssignment.sampleSubmission });
    }
  }

  const submittedAssignment = seededAssignments.find(assignment => assignment.sampleSubmission);
  if (submittedAssignment) {
    const fileName = "demo-project-charter-draft.txt";
    const filePath = path.join(uploadsDirectory, fileName);
    fs.writeFileSync(filePath, "DEMO STUDENT SUBMISSION\n\nThis sample file demonstrates a recorded assignment submission. Replace it with your own work when testing the submission workflow.\n", "utf8");
    const existing = await prisma.submission.findUnique({
      where: { assignmentId_studentId: { assignmentId: submittedAssignment.id, studentId: student.id } }
    });
    const data = { filePath, fileName, status: "SUBMITTED" };
    if (existing) {
      await prisma.submission.update({ where: { id: existing.id }, data });
    } else {
      await prisma.submission.create({
        data: { ...data, assignmentId: submittedAssignment.id, studentId: student.id }
      });
    }
  }

  console.log(`Seed complete: ${demoCourses.length} courses, ${demoCourses.reduce((n, c) => n + c.materials.length, 0)} materials, ${seededAssignments.length} assignments`);
}

main().finally(() => prisma.$disconnect());
