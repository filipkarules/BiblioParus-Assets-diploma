import { Router, type IRouter } from "express";
import { eq, ilike, sql, and, desc, asc, inArray } from "drizzle-orm";
import { db, materialsTable, subjectsTable, usersTable, bookmarksTable, ratingsTable } from "@workspace/db";
import { authMiddleware, optionalAuthMiddleware } from "../middlewares/auth";
import type { Request, Response } from "express";
import type { AuthPayload } from "../middlewares/auth";

const router: IRouter = Router();

function parseId(param: string | string[]): number {
  const raw = Array.isArray(param) ? param[0] : param;
  return parseInt(raw, 10);
}

async function enrichMaterial(material: typeof materialsTable.$inferSelect, userId?: number) {
  const [subject] = await db.select().from(subjectsTable).where(eq(subjectsTable.id, material.subjectId));
  const [author] = await db.select().from(usersTable).where(eq(usersTable.id, material.authorId));

  let isBookmarked = false;
  if (userId) {
    const bm = await db.select().from(bookmarksTable).where(
      and(eq(bookmarksTable.userId, userId), eq(bookmarksTable.materialId, material.id))
    );
    isBookmarked = bm.length > 0;
  }

  return {
    ...material,
    subject: subject ? { id: subject.id, name: subject.name, code: subject.code, description: subject.description, materialsCount: 0 } : null,
    author: author ? { id: author.id, email: author.email, name: author.name, role: author.role, university: author.university, avatarUrl: author.avatarUrl, bio: author.bio, materialsCount: 0, createdAt: author.createdAt } : null,
    isBookmarked,
    commentsCount: 0,
  };
}

router.get("/materials/trending", async (req: Request, res: Response): Promise<void> => {
  const limit = parseInt(String(req.query.limit ?? "6"), 10);
  const materials = await db.select().from(materialsTable)
    .where(eq(materialsTable.status, "published"))
    .orderBy(desc(materialsTable.viewCount))
    .limit(limit);

  const userId = (req as Request & { auth?: AuthPayload }).auth?.userId;
  const enriched = await Promise.all(materials.map(m => enrichMaterial(m, userId)));
  res.json(enriched);
});

router.get("/materials/recent", async (req: Request, res: Response): Promise<void> => {
  const limit = parseInt(String(req.query.limit ?? "8"), 10);
  const materials = await db.select().from(materialsTable)
    .where(eq(materialsTable.status, "published"))
    .orderBy(desc(materialsTable.createdAt))
    .limit(limit);

  const userId = (req as Request & { auth?: AuthPayload }).auth?.userId;
  const enriched = await Promise.all(materials.map(m => enrichMaterial(m, userId)));
  res.json(enriched);
});

router.get("/materials", optionalAuthMiddleware, async (req: Request, res: Response): Promise<void> => {
  const { page = "1", limit = "20", search, subjectId, teacherId, semester, difficulty, tags, status = "published", sortBy } = req.query;
  const pageNum = parseInt(String(page), 10);
  const limitNum = parseInt(String(limit), 10);
  const offset = (pageNum - 1) * limitNum;

  const conditions: ReturnType<typeof eq>[] = [];

  if (status) conditions.push(eq(materialsTable.status, String(status) as "draft" | "published" | "archived"));
  if (subjectId) conditions.push(eq(materialsTable.subjectId, parseInt(String(subjectId), 10)));
  if (semester) conditions.push(eq(materialsTable.semester, String(semester)));
  if (difficulty) conditions.push(eq(materialsTable.difficulty, String(difficulty) as "easy" | "medium" | "hard"));
  if (teacherId) conditions.push(ilike(materialsTable.teacherName, `%${teacherId}%`));
  if (search) conditions.push(ilike(materialsTable.title, `%${search}%`));

  let orderBy = desc(materialsTable.createdAt);
  if (sortBy === "popular") orderBy = desc(materialsTable.viewCount);
  else if (sortBy === "rating") orderBy = desc(materialsTable.averageRating);

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [totalResult] = await db.select({ count: sql<number>`cast(count(*) as int)` })
    .from(materialsTable)
    .where(whereClause);

  const materials = await db.select().from(materialsTable)
    .where(whereClause)
    .orderBy(orderBy)
    .limit(limitNum)
    .offset(offset);

  const userId = (req as Request & { auth?: AuthPayload }).auth?.userId;
  const enriched = await Promise.all(materials.map(m => enrichMaterial(m, userId)));

  res.json({
    data: enriched,
    total: totalResult.count,
    page: pageNum,
    limit: limitNum,
  });
});

router.post("/materials", authMiddleware, async (req: Request, res: Response): Promise<void> => {
  const auth = (req as Request & { auth: AuthPayload }).auth;
  const { title, description, content, subjectId, teacherName, semester, difficulty, tags, status } = req.body;

  if (!title || !subjectId || !difficulty) {
    res.status(400).json({ error: "Title, subjectId, and difficulty required" });
    return;
  }

  const [material] = await db.insert(materialsTable).values({
    title,
    description: description ?? null,
    content: content ?? null,
    subjectId: parseInt(String(subjectId), 10),
    authorId: auth.userId,
    teacherName: teacherName ?? null,
    semester: semester ?? null,
    difficulty: difficulty as "easy" | "medium" | "hard",
    tags: Array.isArray(tags) ? tags : [],
    status: (status as "draft" | "published") ?? "draft",
  }).returning();

  const enriched = await enrichMaterial(material, auth.userId);
  res.status(201).json(enriched);
});

router.get("/materials/:id", optionalAuthMiddleware, async (req: Request, res: Response): Promise<void> => {
  const id = parseId(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [material] = await db.select().from(materialsTable).where(eq(materialsTable.id, id));
  if (!material) { res.status(404).json({ error: "Material not found" }); return; }

  await db.update(materialsTable).set({ viewCount: material.viewCount + 1 }).where(eq(materialsTable.id, id));
  material.viewCount += 1;

  const userId = (req as Request & { auth?: AuthPayload }).auth?.userId;
  const enriched = await enrichMaterial(material, userId);
  res.json(enriched);
});

router.patch("/materials/:id", authMiddleware, async (req: Request, res: Response): Promise<void> => {
  const auth = (req as Request & { auth: AuthPayload }).auth;
  const id = parseId(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [existing] = await db.select().from(materialsTable).where(eq(materialsTable.id, id));
  if (!existing) { res.status(404).json({ error: "Material not found" }); return; }

  if (existing.authorId !== auth.userId && auth.role !== "admin") {
    res.status(403).json({ error: "Forbidden" }); return;
  }

  const { title, description, content, subjectId, teacherName, semester, difficulty, tags, status } = req.body;
  const updates: Partial<typeof materialsTable.$inferInsert> = {};
  if (title !== undefined) updates.title = title;
  if (description !== undefined) updates.description = description;
  if (content !== undefined) updates.content = content;
  if (subjectId !== undefined) updates.subjectId = parseInt(String(subjectId), 10);
  if (teacherName !== undefined) updates.teacherName = teacherName;
  if (semester !== undefined) updates.semester = semester;
  if (difficulty !== undefined) updates.difficulty = difficulty as "easy" | "medium" | "hard";
  if (tags !== undefined) updates.tags = Array.isArray(tags) ? tags : [];
  if (status !== undefined) updates.status = status as "draft" | "published" | "archived";

  const [updated] = await db.update(materialsTable).set(updates).where(eq(materialsTable.id, id)).returning();
  const enriched = await enrichMaterial(updated, auth.userId);
  res.json(enriched);
});

router.delete("/materials/:id", authMiddleware, async (req: Request, res: Response): Promise<void> => {
  const auth = (req as Request & { auth: AuthPayload }).auth;
  const id = parseId(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [existing] = await db.select().from(materialsTable).where(eq(materialsTable.id, id));
  if (!existing) { res.status(404).json({ error: "Material not found" }); return; }

  if (existing.authorId !== auth.userId && auth.role !== "admin") {
    res.status(403).json({ error: "Forbidden" }); return;
  }

  await db.delete(materialsTable).where(eq(materialsTable.id, id));
  res.sendStatus(204);
});

router.post("/materials/:id/rate", authMiddleware, async (req: Request, res: Response): Promise<void> => {
  const auth = (req as Request & { auth: AuthPayload }).auth;
  const id = parseId(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const value = parseInt(String(req.body.value), 10);
  if (isNaN(value) || value < 1 || value > 5) {
    res.status(400).json({ error: "Rating must be 1-5" }); return;
  }

  await db.insert(ratingsTable).values({
    userId: auth.userId,
    materialId: id,
    value,
  }).onConflictDoUpdate({
    target: [ratingsTable.userId, ratingsTable.materialId],
    set: { value },
  });

  const [result] = await db.select({ avg: sql<number>`avg(value)`, count: sql<number>`cast(count(*) as int)` })
    .from(ratingsTable)
    .where(eq(ratingsTable.materialId, id));

  const avg = Math.round((result.avg ?? 0) * 10) / 10;
  await db.update(materialsTable).set({ averageRating: avg, ratingsCount: result.count }).where(eq(materialsTable.id, id));

  res.json({ averageRating: avg, ratingsCount: result.count });
});

export default router;
