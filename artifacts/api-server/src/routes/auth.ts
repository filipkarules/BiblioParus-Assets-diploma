import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import { authMiddleware, signToken } from "../middlewares/auth";
import type { Request, Response } from "express";
import type { AuthPayload } from "../middlewares/auth";

const router: IRouter = Router();

router.post("/auth/register", async (req: Request, res: Response): Promise<void> => {
  const { email, password, name, role, university } = req.body;
  if (!email || !password || !name || !role) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }
  if (!["student", "teacher"].includes(role)) {
    res.status(400).json({ error: "Role must be student or teacher" });
    return;
  }
  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (existing.length > 0) {
    res.status(400).json({ error: "Email already registered" });
    return;
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const [user] = await db.insert(usersTable).values({
    email,
    passwordHash,
    name,
    role,
    university: university ?? null,
  }).returning();
  const token = signToken(user.id, user.role);
  res.status(201).json({
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      university: user.university,
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      materialsCount: 0,
      createdAt: user.createdAt,
    },
  });
});

router.post("/auth/login", async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: "Email and password required" });
    return;
  }
  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (!user) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }
  const token = signToken(user.id, user.role);
  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      university: user.university,
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      materialsCount: 0,
      createdAt: user.createdAt,
    },
  });
});

router.get("/auth/me", authMiddleware, async (req: Request, res: Response): Promise<void> => {
  const auth = (req as Request & { auth: AuthPayload }).auth;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, auth.userId));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    university: user.university,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
    materialsCount: 0,
    createdAt: user.createdAt,
  });
});

export default router;
