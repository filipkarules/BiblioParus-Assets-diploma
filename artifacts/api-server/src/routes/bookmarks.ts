import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, bookmarksTable, materialsTable, subjectsTable, usersTable } from "@workspace/db";
import { authMiddleware } from "../middlewares/auth";
import type { Request, Response } from "express";
import type { AuthPayload } from "../middlewares/auth";

const router: IRouter = Router();

function parseId(param: string | string[]): number {
  const raw = Array.isArray(param) ? param[0] : param;
  return parseInt(raw, 10);
}

router.get("/bookmarks", authMiddleware, async (req: Request, res: Response): Promise<void> => {
  const auth = (req as Request & { auth: AuthPayload }).auth;

  const bms = await db.select().from(bookmarksTable).where(eq(bookmarksTable.userId, auth.userId));
  const materialIds = bms.map(b => b.materialId);

  if (materialIds.length === 0) {
    res.json([]);
    return;
  }

  const materials = await db.select().from(materialsTable)
    .where(eq(materialsTable.id, materialIds[0]));

  const allMaterials = await Promise.all(materialIds.map(async (mid) => {
    const [m] = await db.select().from(materialsTable).where(eq(materialsTable.id, mid));
    if (!m) return null;
    const [subject] = await db.select().from(subjectsTable).where(eq(subjectsTable.id, m.subjectId));
    const [author] = await db.select().from(usersTable).where(eq(usersTable.id, m.authorId));
    return {
      ...m,
      subject: subject ? { id: subject.id, name: subject.name, code: subject.code, description: subject.description, materialsCount: 0 } : null,
      author: author ? { id: author.id, email: author.email, name: author.name, role: author.role, university: author.university, avatarUrl: author.avatarUrl, bio: author.bio, materialsCount: 0, createdAt: author.createdAt } : null,
      isBookmarked: true,
      commentsCount: 0,
    };
  }));

  res.json(allMaterials.filter(Boolean));
});

router.post("/bookmarks/:materialId", authMiddleware, async (req: Request, res: Response): Promise<void> => {
  const auth = (req as Request & { auth: AuthPayload }).auth;
  const materialId = parseId(req.params.materialId);
  if (isNaN(materialId)) { res.status(400).json({ error: "Invalid ID" }); return; }

  await db.insert(bookmarksTable).values({
    userId: auth.userId,
    materialId,
  }).onConflictDoNothing();

  res.status(201).json({ success: true });
});

router.delete("/bookmarks/:materialId", authMiddleware, async (req: Request, res: Response): Promise<void> => {
  const auth = (req as Request & { auth: AuthPayload }).auth;
  const materialId = parseId(req.params.materialId);
  if (isNaN(materialId)) { res.status(400).json({ error: "Invalid ID" }); return; }

  await db.delete(bookmarksTable).where(
    and(eq(bookmarksTable.userId, auth.userId), eq(bookmarksTable.materialId, materialId))
  );

  res.sendStatus(204);
});

export default router;
