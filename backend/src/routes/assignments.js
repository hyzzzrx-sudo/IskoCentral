import express from "express";
import fs from "fs";
import { z } from "zod";
import { prisma } from "../db.js";
import { requireAuth, requireRole } from "../auth.js";
import { createUploader } from "../uploads.js";

export const assignmentsRouter = express.Router();
const submissionUpload = createUploader(/^(application\/pdf|application\/msword|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document|application\/zip|text\/plain)$/i, 20);

assignmentsRouter.use(requireAuth);

async function facultyCourse(req, courseId) {
  return req.user.role === "FACULTY"
    ? await prisma.course.findFirst({ where: { id: courseId, facultyId: req.user.id } })
    : null;
}

assignmentsRouter.post("/", requireRole("FACULTY"), async (req, res) => {
  const schema = z.object({
    courseId: z.number().int().positive(),
    title: z.string().trim().min(2).max(150),
    description: z.string().trim().min(1).max(5000),
    dueDate: z.string().datetime()
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: parsed.error.errors[0].message });
  if (!await facultyCourse(req, parsed.data.courseId)) return res.status(404).json({ message: "Course not found" });
  const assignment = await prisma.assignment.create({
    data: { courseId: parsed.data.courseId, facultyId: req.user.id, title: parsed.data.title, description: parsed.data.description, dueDate: new Date(parsed.data.dueDate) }
  });
  res.status(201).json({ assignment });
});

assignmentsRouter.get("/", async (req, res) => {
  if (req.user.role === "FACULTY") {
    const assignments = await prisma.assignment.findMany({
      where: { facultyId: req.user.id },
      include: { course: { select: { courseCode: true, courseName: true } }, _count: { select: { submissions: true } } },
      orderBy: { dueDate: "asc" }
    });
    return res.json({ assignments });
  }
  const assignments = await prisma.assignment.findMany({
    where: { course: { enrollments: { some: { studentId: req.user.id } } } },
    include: { course: { select: { courseCode: true, courseName: true } }, submissions: { where: { studentId: req.user.id }, select: { id: true, submittedAt: true, status: true, fileName: true } } },
    orderBy: { dueDate: "asc" }
  });
  res.json({ assignments });
});

assignmentsRouter.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const assignment = await prisma.assignment.findUnique({
    where: { id },
    include: { course: { select: { id: true, courseCode: true, courseName: true, facultyId: true, enrollments: req.user.role === "STUDENT" ? { where: { studentId: req.user.id }, select: { id: true } } : true } } }
  });
  if (!assignment) return res.status(404).json({ message: "Assignment not found" });
  if (req.user.role === "FACULTY" && assignment.facultyId !== req.user.id) return res.status(403).json({ message: "You do not have permission to view this assignment" });
  if (req.user.role === "STUDENT" && assignment.course.enrollments.length === 0) return res.status(403).json({ message: "You are not enrolled in this course" });
  const submission = req.user.role === "STUDENT" ? await prisma.submission.findUnique({ where: { assignmentId_studentId: { assignmentId: id, studentId: req.user.id } } }) : null;
  res.json({ assignment, submission });
});

assignmentsRouter.patch("/:id", requireRole("FACULTY"), async (req, res) => {
  const id = Number(req.params.id);
  const assignment = await prisma.assignment.findUnique({ where: { id } });
  if (!assignment || assignment.facultyId !== req.user.id) return res.status(404).json({ message: "Assignment not found" });
  const schema = z.object({
    courseId: z.number().int().positive().optional(),
    title: z.string().trim().min(2).max(150).optional(),
    description: z.string().trim().min(1).max(5000).optional(),
    dueDate: z.string().datetime().optional()
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: parsed.error.errors[0].message });
  if (parsed.data.courseId && !await facultyCourse(req, parsed.data.courseId)) return res.status(404).json({ message: "Course not found" });
  const updated = await prisma.assignment.update({
    where: { id },
    data: { ...parsed.data, dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : undefined }
  });
  res.json({ assignment: updated });
});

assignmentsRouter.post("/:id/submissions", requireRole("STUDENT"), submissionUpload.single("file"), async (req, res) => {
  const id = Number(req.params.id);
  const assignment = await prisma.assignment.findUnique({ where: { id }, include: { course: { include: { enrollments: { where: { studentId: req.user.id } } } } } });
  if (!assignment || assignment.course.enrollments.length === 0) {
    if (req.file) fs.unlinkSync(req.file.path);
    return res.status(404).json({ message: "Assignment not found or course not accessible" });
  }
  if (!req.file) return res.status(400).json({ message: "A submission file is required" });
  try {
    const submission = await prisma.submission.create({
      data: { assignmentId: id, studentId: req.user.id, filePath: req.file.path, fileName: req.file.originalname }
    });
    res.status(201).json({ submission });
  } catch (error) {
    fs.unlinkSync(req.file.path);
    if (error.code === "P2002") return res.status(409).json({ message: "A submission has already been recorded for this assignment" });
    res.status(500).json({ message: "Unable to submit assignment" });
  }
});
