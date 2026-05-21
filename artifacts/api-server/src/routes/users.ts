import { Router, type IRouter } from "express";
import { eq, ilike, sql } from "drizzle-orm";
import { db, usersTable, materialsTable } from "@workspace/db";
import { authMiddleware } from "../middlewares/auth";
import type { Request, Response } from "express";
import type { AuthPayload } from "../middlewares/auth";

const router: IRouter = Router();

function parseId(param: string | string[]): number {
  const raw = Array.isArray(param) ? param[0] : param;
  return parseInt(raw, 10);
}

router.get("/users", async (req: Request, res: Response): Promise<void> => {
  const { page = "1", limit = "20", role, search } = req.query;
  const pageNum = parseInt(String(page), 10);
  const limitNum = parseInt(String(limit), 10);
  const offset = (pageNum - 1) * limitNum;

  let users = await db.select().from(usersTable).limit(limitNum).offset(offset);
  if (role) users = users.filter(u => u.role === role);
  if (search && typeof search === "string") {
    const lower = search.toLowerCase();
    users = users.filter(u => u.name.toLowerCase().includes(lower) || u.email.toLowerCase().includes(lower));
  }

  const [totalResult] = await db.select({ count: sql<number>`cast(count(*) as int)` }).from(usersTable);

  const usersWithCount = await Promise.all(users.map(async (user) => {
    const [countResult] = await db.select({ count: sql<number>`cast(count(*) as int)` })
      .from(materialsTable).where(eq(materialsTable.authorId, user.id));
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      university: user.university,
      avatarUrl: user.avatarUrl,
      bio: user.bio,
      materialsCount: countResult.count,
      createdAt: user.createdAt,
    };
  }));

  res.json({
    data: usersWithCount,
    total: totalResult.count,
    page: pageNum,
    limit: limitNum,
  });
});

router.get("/users/:id", async (req: Request, res: Response): Promise<void> => {
  const id = parseId(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id));
  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  const [countResult] = await db.select({ count: sql<number>`cast(count(*) as int)` })
    .from(materialsTable).where(eq(materialsTable.authorId, id));

  const recentMaterials = await db.select().from(materialsTable)
    .where(eq(materialsTable.authorId, id))
    .orderBy(sql`created_at desc`)
    .limit(5);

  res.json({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    university: user.university,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
    materialsCount: countResult.count,
    recentMaterials: recentMaterials.map(m => ({
      id: m.id,
      title: m.title,
      description: m.description,
      content: m.content,
      subjectId: m.subjectId,
      subject: null,
      authorId: m.authorId,
      author: null,
      teacherName: m.teacherName,
      semester: m.semester,
      difficulty: m.difficulty,
      tags: m.tags,
      status: m.status,
      viewCount: m.viewCount,
      averageRating: m.averageRating,
      ratingsCount: m.ratingsCount,
      commentsCount: 0,
      isBookmarked: false,
      createdAt: m.createdAt,
      updatedAt: m.updatedAt,
    })),
    createdAt: user.createdAt,
  });
});

router.patch("/users/:id", authMiddleware, async (req: Request, res: Response): Promise<void> => {
  const auth = (req as Request & { auth: AuthPayload }).auth;
  const id = parseId(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  if (auth.userId !== id && auth.role !== "admin") {
    res.status(403).json({ error: "Forbidden" }); return;
  }

  const { name, bio, university, avatarUrl } = req.body;
  const updates: Partial<typeof usersTable.$inferInsert> = {};
  if (name !== undefined) updates.name = name;
  if (bio !== undefined) updates.bio = bio;
  if (university !== undefined) updates.university = university;
  if (avatarUrl !== undefined) updates.avatarUrl = avatarUrl;

  const [updated] = await db.update(usersTable).set(updates).where(eq(usersTable.id, id)).returning();

  const [countResult] = await db.select({ count: sql<number>`cast(count(*) as int)` })
    .from(materialsTable).where(eq(materialsTable.authorId, id));

  res.json({
    id: updated.id,
    email: updated.email,
    name: updated.name,
    role: updated.role,
    university: updated.university,
    avatarUrl: updated.avatarUrl,
    bio: updated.bio,
    materialsCount: countResult.count,
    createdAt: updated.createdAt,
  });
});

export default router;
