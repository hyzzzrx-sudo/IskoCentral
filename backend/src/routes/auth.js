import express from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../db.js";
import { requireAuth, signToken } from "../auth.js";

export const authRouter = express.Router();

const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(72),
  role: z.enum(["STUDENT", "FACULTY"]),
  facultyCode: z.string().max(128).optional()
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1)
});

authRouter.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: parsed.error.errors[0].message });
  if (parsed.data.role === "FACULTY") {
    if (!process.env.FACULTY_REGISTRATION_CODE) {
      return res.status(503).json({ message: "Faculty self-registration is not configured" });
    }
    if (parsed.data.facultyCode !== process.env.FACULTY_REGISTRATION_CODE) {
      return res.status(403).json({ message: "A valid faculty registration code is required" });
    }
  }
  try {
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const user = await prisma.user.create({
      data: { name: parsed.data.name, email: parsed.data.email.toLowerCase(), passwordHash, role: parsed.data.role },
      select: { id: true, name: true, email: true, role: true }
    });
    res.cookie("token", signToken(user), {
      httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 8 * 60 * 60 * 1000
    });
    res.status(201).json({ user });
  } catch (error) {
    if (error.code === "P2002") return res.status(409).json({ message: "An account with this email already exists" });
    res.status(500).json({ message: "Unable to create account" });
  }
});

authRouter.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Enter a valid email and password" });
  const user = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }
  res.cookie("token", signToken(user), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 8 * 60 * 60 * 1000
  });
  res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

authRouter.post("/logout", (_req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out" });
});

authRouter.get("/me", requireAuth, (req, res) => res.json({ user: req.user }));

authRouter.patch("/profile", requireAuth, async (req, res) => {
  const schema = z.object({ name: z.string().trim().min(2).max(100), email: z.string().trim().email().max(254) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: parsed.error.errors[0].message });
  try {
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: { name: parsed.data.name, email: parsed.data.email.toLowerCase() },
      select: { id: true, name: true, email: true, role: true }
    });
    res.json({ user });
  } catch (error) {
    if (error.code === "P2002") return res.status(409).json({ message: "Email address is already in use" });
    res.status(500).json({ message: "Unable to update profile" });
  }
});

authRouter.patch("/password", requireAuth, async (req, res) => {
  const schema = z.object({ currentPassword: z.string().min(1), newPassword: z.string().min(8).max(72) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "New password must be at least 8 characters" });
  const current = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!await bcrypt.compare(parsed.data.currentPassword, current.passwordHash)) {
    return res.status(401).json({ message: "Current password is incorrect" });
  }
  await prisma.user.update({ where: { id: req.user.id }, data: { passwordHash: await bcrypt.hash(parsed.data.newPassword, 12) } });
  res.json({ message: "Password changed" });
});
