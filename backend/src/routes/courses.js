import express from "express";
import path from "path";
import fs from "fs";
import { z } from "zod";
import { prisma } from "../db.js";
import { requireAuth, requireRole } from "../auth.js";
import { createUploader } from "../uploads.js";

export const coursesRouter = express.Router();
const materialUpload = createUploader(/^(text\/(plain|csv)|application\/(pdf|msword|vnd\.openxmlformats-officedocument\.wordprocessingml\.document|vnd\.ms-excel|vnd\.openxmlformats-officedocument\.spreadsheetml\.sheet|vnd\.ms-powerpoint|vnd\.openxmlformats-officedocument\.presentationml\.presentation))$/i, 10);

coursesRouter.use(requireAuth);

coursesRouter.get("/", async (req, res) => {
  const courses = req.user.role === "FACULTY"
    ? await prisma.course.findMany({ where: { facultyId: req.user.id }, include: { _count: { select: { enrollments: true, materials: true, assignments: true } } }, orderBy: { courseName: "asc" } })
    : await prisma.course.findMany({ where: { enrollments: { some: { studentId: req.user.id } } }, include: { faculty: { select: { name: true } }, _count: { select: { materials: true, assignments: true } } }, orderBy: { courseName: "asc" } });
  res.json({ courses });
});

coursesRouter.post("/", requireRole("FACULTY"), async (req, res) => {
  const schema = z.object({ courseCode: z.string().trim().min(2).max(30), courseName: z.string().trim().min(2).max(150), description: z.string().trim().min(0).max(3000) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: parsed.error.errors[0].message });
  try {
    const course = await prisma.course.create({ data: { ...parsed.data, facultyId: req.user.id } });
    res.status(201).json({ course });
  } catch (error) {
    if (error.code === "P2002") return res.status(409).json({ message: "Course code already exists" });
    res.status(500).json({ message: "Unable to create course" });
  }
});

coursesRouter.patch("/:id", requireRole("FACULTY"), async (req, res) => {
  const course = await prisma.course.findUnique({ where: { id: Number(req.params.id) } });
  if (!course) return res.status(404).json({ message: "Course not found" });
  if (course.facultyId !== req.user.id) return res.status(403).json({ message: "You do not own this course" });
  const schema = z.object({ courseCode: z.string().trim().min(2).max(30).optional(), courseName: z.string().trim().min(2).max(150).optional(), description: z.string().trim().max(3000).optional() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: parsed.error.errors[0].message });
  try {
    const updated = await prisma.course.update({ where: { id: course.id }, data: parsed.data });
    res.json({ course: updated });
  } catch (error) {
    if (error.code === "P2002") return res.status(409).json({ message: "Course code already exists" });
    res.status(500).json({ message: "Unable to update course" });
  }
});

async function canAccessCourse(req, courseId) {
  if (req.user.role === "FACULTY") {
    const course = await prisma.course.findFirst({ where: { id: courseId, facultyId: req.user.id } });
    return Boolean(course);
  }
  const enrollment = await prisma.enrollment.findUnique({ where: { courseId_studentId: { courseId, studentId: req.user.id } } });
  return Boolean(enrollment);
}

coursesRouter.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!await canAccessCourse(req, id)) return res.status(404).json({ message: "Course not found or not accessible" });
  const course = await prisma.course.findUnique({
    where: { id },
    include: { faculty: { select: { name: true, email: true } }, materials: { orderBy: { uploadedAt: "desc" } }, assignments: { orderBy: { dueDate: "asc" } } }
  });
  res.json({ course });
});

coursesRouter.post("/:id/materials", requireRole("FACULTY"), materialUpload.single("file"), async (req, res) => {
  const id = Number(req.params.id);
  if (!await canAccessCourse(req, id)) return res.status(404).json({ message: "Course not found" });
  if (!req.file) return res.status(400).json({ message: "A file is required" });
  const parsed = z.object({ title: z.string().trim().min(2).max(150), description: z.string().trim().max(3000).optional().default("") }).safeParse(req.body);
  if (!parsed.success) {
    fs.unlinkSync(req.file.path);
    return res.status(400).json({ message: parsed.error.errors[0].message });
  }
  const material = await prisma.material.create({
    data: { courseId: id, uploadedBy: req.user.id, title: parsed.data.title, description: parsed.data.description, filePath: req.file.path, fileName: req.file.originalname }
  });
  res.status(201).json({ material });
});

coursesRouter.get("/:id/materials", async (req, res) => {
  const id = Number(req.params.id);
  if (!await canAccessCourse(req, id)) return res.status(404).json({ message: "Course not found or not accessible" });
  const materials = await prisma.material.findMany({ where: { courseId: id }, orderBy: { uploadedAt: "desc" } });
  res.json({ materials });
});

coursesRouter.get("/:courseId/materials/:materialId/download", async (req, res) => {
  const courseId = Number(req.params.courseId);
  if (!await canAccessCourse(req, courseId)) return res.status(404).json({ message: "Course not found or not accessible" });
  const material = await prisma.material.findFirst({ where: { id: Number(req.params.materialId), courseId } });
  if (!material || !fs.existsSync(material.filePath)) return res.status(404).json({ message: "Material file not found" });
  res.download(path.resolve(material.filePath), material.fileName);
});

coursesRouter.delete("/:courseId/materials/:materialId", requireRole("FACULTY"), async (req, res) => {
  const courseId = Number(req.params.courseId);
  if (!await canAccessCourse(req, courseId)) return res.status(404).json({ message: "Course not found" });
  const material = await prisma.material.findFirst({ where: { id: Number(req.params.materialId), courseId } });
  if (!material) return res.status(404).json({ message: "Material not found" });
  await prisma.material.delete({ where: { id: material.id } });
  if (fs.existsSync(material.filePath)) fs.unlinkSync(material.filePath);
  res.json({ message: "Material deleted" });
});
