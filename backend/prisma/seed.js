import "dotenv/config";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { PrismaClient } from "@prisma/client";
import { writeDemoFile } from "./demo-files.js";

const prisma = new PrismaClient();
const uploadsDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../uploads");
const previousDemoCourseCodes = ["IT-PM301", "IT-WD302", "IT-DB303", "IT-SAD304"];
const previousDemoFiles = [
  "pm-course-orientation.txt",
  "pm-charter-guide.txt",
  "pm-risk-register.txt",
  "web-responsive-checklist.txt",
  "web-accessible-forms.txt",
  "db-relational-design.txt",
  "db-data-dictionary.txt",
  "sad-interview-prompts.txt",
  "sad-use-case-guide.txt",
  "demo-project-charter-draft.txt"
];

const demoCourses = [
  {
    courseCode: "COMP 015",
    courseName: "Fundamentals of Research",
    description: "Develop research questions, review sources, and communicate a focused proposal.",
    materials: [
      { title: "Research proposal structure", fileName: "research-proposal-structure.pdf", type: "pdf", description: "A sample guide to the sections of a concise research proposal.", content: ["Start with a clear working title.", "Introduce the topic and explain its context.", "State a focused problem and research question.", "Describe objectives, scope, and intended method.", "List credible sources and explain their relevance."] },
      { title: "Source review checklist", fileName: "research-source-checklist.txt", type: "text", description: "Questions for evaluating sources and taking useful research notes.", content: "RESEARCH SOURCE CHECKLIST\n\n- Is the source relevant to the research question?\n- Who created it, and what expertise do they have?\n- When was it published or updated?\n- What evidence supports its claims?\n- What limitations or possible bias should be noted?\n\nRecord the citation and a brief note in your own words." }
    ],
    assignments: [
      { title: "Research Topic and Problem Statement", description: "Submit a one-page concept note with a working title, background, problem statement, research question, and scope. Use clear language and include at least two credible preliminary references.", daysUntilDue: 5, sampleSubmission: { fileName: "sample-research-concept.pdf", type: "pdf", content: ["Working title: Improving access to course resources", "Problem: Students may have difficulty locating current learning files.", "Question: How can a course workspace make materials easier to find?", "Scope: A small prototype and feedback from intended users."] } },
      { title: "Annotated Source Notes", description: "Choose three relevant references. For each, provide a citation, a short summary, and one sentence explaining how it informs your research question.", daysUntilDue: 13 }
    ]
  },
  {
    courseCode: "COMP 016",
    courseName: "Web Development",
    description: "Build clear, responsive web pages and practice accessible forms and interface patterns.",
    materials: [
      { title: "Responsive page planning", fileName: "responsive-page-planning.pdf", type: "pdf", description: "A short planning guide for page layout across common screen sizes.", content: ["Start with the main user task.", "Group related content into clear sections.", "Keep navigation consistent and concise.", "Check the layout at narrow and wide widths.", "Make focus, hover, loading, and error states visible."] },
      { title: "Accessible form checklist", fileName: "accessible-form-checklist.txt", type: "text", description: "Practical checks for labels, validation, and keyboard use.", content: "ACCESSIBLE FORM CHECKLIST\n\n1. Give each field a visible label.\n2. Explain requirements before submission.\n3. Keep entered values when validation fails.\n4. Show a useful error message near the form.\n5. Confirm success after the action completes.\n6. Check keyboard navigation and visible focus." }
    ],
    assignments: [
      { title: "Responsive Course Page", description: "Create a responsive course-page mockup with a clear heading, resource list, and assignment area. Include a short note describing how the layout changes on a narrow screen.", daysUntilDue: 8, sampleSubmission: { fileName: "sample-course-page-notes.txt", type: "text", content: "SAMPLE WEB DEVELOPMENT SUBMISSION\n\nPage sections:\n- Course title and overview\n- Learning resource list with file types\n- Assignment cards with deadlines\n\nMobile behavior: stack cards in one column and keep actions full-width." } },
      { title: "Form Usability Review", description: "Review a registration or submission form. Document its labels, keyboard flow, validation feedback, and two practical usability improvements.", daysUntilDue: 16 }
    ]
  },
  {
    courseCode: "COMP 017",
    courseName: "Multimedia",
    description: "Plan multimedia assets and consider audience, format, accessibility, and production needs.",
    materials: [
      { title: "Media asset inventory", fileName: "media-asset-inventory.csv", type: "csv", description: "A sample inventory for documenting media assets and their intended use.", content: "asset_name,format,purpose,accessibility_note\ncourse-banner.jpg,JPG,Course header,Provide meaningful alt text\nlesson-intro.mp4,MP4,Lesson overview,Include captions\nprocess-diagram.svg,SVG,Explain a workflow,Check contrast and text labels" },
      { title: "Storyboard planning guide", fileName: "multimedia-storyboard-guide.pdf", type: "pdf", description: "Prompts for organizing a short educational multimedia sequence.", content: ["Define one learning objective.", "Identify the intended audience.", "Plan the opening, main idea, and conclusion.", "Choose media that supports the message.", "Plan captions, transcripts, and image descriptions."] }
    ],
    assignments: [
      { title: "Learning Media Storyboard", description: "Prepare a five-frame storyboard for a short learning resource. Include the goal, narration or on-screen text, intended visual, and one accessibility consideration per frame.", daysUntilDue: 11 }
    ]
  },
  {
    courseCode: "COMP 018",
    courseName: "Database Administration",
    description: "Practice database maintenance planning, access principles, backup awareness, and clear documentation.",
    materials: [
      { title: "Database maintenance log", fileName: "database-maintenance-log.csv", type: "csv", description: "A sample log format for recording routine maintenance activity.", content: "date,activity,scope,result,follow_up\n2026-12-01,Review users,Demo database,Completed,Remove unused accounts\n2026-12-02,Check backup,Practice dataset,Verified,Record restore procedure\n2026-12-03,Review storage,Course uploads,Completed,Confirm file limits" },
      { title: "Backup and restore checklist", fileName: "backup-restore-checklist.pdf", type: "pdf", description: "A planning checklist for backups and recovery verification.", content: ["Define what data is in scope.", "Select a backup schedule that meets the need.", "Store backups separately from the live database.", "Restrict access to backup files.", "Practice a restore and record the result."] }
    ],
    assignments: [
      { title: "Database Operations Plan", description: "Write a brief operations plan covering least-privilege access, backup frequency, restore verification, and how to document maintenance. Use the provided log format as a reference.", daysUntilDue: 10 }
    ]
  },
  {
    courseCode: "ELEC IT-F1",
    courseName: "IT Elective 1",
    description: "Explore an applied information-technology topic through a scoped learning activity and project brief.",
    materials: [
      { title: "Applied IT project brief", fileName: "applied-it-project-brief.pdf", type: "pdf", description: "A sample brief for choosing and scoping an applied IT problem.", content: ["Choose a practical problem and identify its users.", "Describe the current process and its constraints.", "Propose a small, testable improvement.", "List the expected deliverable and evaluation criteria.", "Keep the solution within the approved course scope."] },
      { title: "Topic exploration notes", fileName: "it-elective-topic-notes.txt", type: "text", description: "Prompts for comparing possible elective project topics.", content: "TOPIC EXPLORATION NOTES\n\nFor each candidate topic, write:\n- Who experiences the problem?\n- What evidence suggests it matters?\n- What can be demonstrated within the course?\n- What data or permissions would be required?\n- What will remain out of scope?" }
    ],
    assignments: [
      { title: "Applied IT Topic Proposal", description: "Propose one small applied IT project. Identify the intended users, problem evidence, planned deliverable, evaluation approach, and clear exclusions.", daysUntilDue: 15 }
    ]
  },
  {
    courseCode: "GEED 006",
    courseName: "Art Appreciation/Pagpapahalaga sa Sining",
    description: "Observe, describe, and interpret artworks with attention to context, medium, and perspective.",
    materials: [
      { title: "Artwork observation guide", fileName: "artwork-observation-guide.pdf", type: "pdf", description: "A simple framework for describing an artwork before interpreting it.", content: ["Observe: What can you see without judging it?", "Describe: Which elements, materials, and techniques stand out?", "Interpret: What meaning might the artist communicate?", "Contextualize: What information about time or place is relevant?", "Reflect: How might another viewer interpret it differently?"] },
      { title: "Visual analysis worksheet", fileName: "visual-analysis-worksheet.txt", type: "text", description: "Prompts for recording visual observations and a supported interpretation.", content: "VISUAL ANALYSIS WORKSHEET\n\nArtwork and artist:\nMedium and date:\nFirst observation:\nImportant visual elements:\nPossible interpretation:\nEvidence supporting the interpretation:\nQuestion for further reflection:\n\nSeparate what you observe from what you infer." }
    ],
    assignments: [
      { title: "Artwork Observation and Reflection", description: "Choose an artwork and write a short reflection. Separate observation from interpretation, identify relevant visual elements, and support your interpretation with details from the work.", daysUntilDue: 18 }
    ]
  },
  {
    courseCode: "INTE 301",
    courseName: "Systems Integration and Architecture 1",
    description: "Describe system boundaries, interfaces, and integration considerations using clear technical artifacts.",
    materials: [
      { title: "Integration boundary checklist", fileName: "integration-boundary-checklist.pdf", type: "pdf", description: "Questions for identifying systems, interfaces, and data boundaries.", content: ["Name each participating system and owner.", "Identify the purpose of each interface.", "Record data exchanged and expected formats.", "Note authentication and error-handling expectations.", "List dependencies and integration test evidence."] },
      { title: "Interface inventory", fileName: "system-interface-inventory.csv", type: "csv", description: "A sample inventory for tracking system interfaces and dependencies.", content: "interface,source,target,data,owner\nCourse API,Web client,Express API,Course records,Application team\nMaterial download,Web client,Express API,Authorized file stream,Application team\nLMS database,Express API,MySQL,Course and assignment data,Database team" }
    ],
    assignments: [
      { title: "System Context and Interface Map", description: "Draw a system-context view for a small learning application. Identify users, external systems, data exchanged, and one key integration dependency.", daysUntilDue: 20 }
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
  const conflictingCourses = await prisma.course.findMany({
    where: {
      courseCode: { in: demoCourses.map(course => course.courseCode) },
      facultyId: { not: faculty.id }
    },
    select: { courseCode: true }
  });
  if (conflictingCourses.length) {
    throw new Error(`Demo course code ${conflictingCourses[0].courseCode} is already owned by another faculty account`);
  }

  const previousCourses = await prisma.course.findMany({
    where: { courseCode: { in: previousDemoCourseCodes }, facultyId: faculty.id },
    include: { materials: { select: { filePath: true } }, assignments: { select: { submissions: { select: { filePath: true } } } } }
  });
  const previousUploadPaths = previousCourses.flatMap(course => [
    ...course.materials.map(material => material.filePath),
    ...course.assignments.flatMap(assignment => assignment.submissions.map(submission => submission.filePath))
  ]);
  await prisma.course.deleteMany({
    where: { courseCode: { in: previousDemoCourseCodes }, facultyId: faculty.id }
  });
  const uploadsPrefix = `${uploadsDirectory}${path.sep}`;
  for (const filePath of previousUploadPaths) {
    const resolvedPath = path.resolve(filePath);
    if (resolvedPath.startsWith(uploadsPrefix) && fs.existsSync(resolvedPath)) {
      fs.unlinkSync(resolvedPath);
    }
  }
  for (const fileName of previousDemoFiles) {
    const oldFilePath = path.join(uploadsDirectory, fileName);
    if (fs.existsSync(oldFilePath)) fs.unlinkSync(oldFilePath);
  }

  let materialCount = 0;
  let assignmentCount = 0;
  for (const definition of demoCourses) {
    const existingCourse = await prisma.course.findUnique({ where: { courseCode: definition.courseCode } });
    const courseData = {
      courseCode: definition.courseCode,
      courseName: definition.courseName,
      description: definition.description,
      facultyId: faculty.id
    };
    const course = existingCourse
      ? await prisma.course.update({ where: { id: existingCourse.id }, data: courseData })
      : await prisma.course.create({ data: courseData });
    await prisma.enrollment.upsert({
      where: { courseId_studentId: { courseId: course.id, studentId: student.id } },
      update: {},
      create: { courseId: course.id, studentId: student.id }
    });

    for (const material of definition.materials) {
      const filePath = writeDemoFile(uploadsDirectory, material.fileName, material.type, material.content);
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
      materialCount += 1;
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
      assignmentCount += 1;

      if (definitionAssignment.sampleSubmission) {
        const sample = definitionAssignment.sampleSubmission;
        const filePath = writeDemoFile(uploadsDirectory, sample.fileName, sample.type, sample.content);
        const existingSubmission = await prisma.submission.findUnique({
          where: { assignmentId_studentId: { assignmentId: assignment.id, studentId: student.id } }
        });
        const submissionData = { filePath, fileName: sample.fileName, status: "SUBMITTED" };
        if (existingSubmission) {
          await prisma.submission.update({ where: { id: existingSubmission.id }, data: submissionData });
        } else {
          await prisma.submission.create({
            data: { ...submissionData, assignmentId: assignment.id, studentId: student.id }
          });
        }
      }
    }
  }

  console.log(`Seed complete: ${demoCourses.length} courses, ${materialCount} materials, ${assignmentCount} assignments`);
}

main().finally(() => prisma.$disconnect());
