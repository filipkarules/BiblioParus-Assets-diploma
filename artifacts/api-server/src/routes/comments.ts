import { Router, type IRouter } from "express";
import { eq, isNull, and } from "drizzle-orm";
import { db, commentsTable, usersTable } from "@workspace/db";
import { authMiddleware } from "../middlewares/auth";
import type { Request, Response } from "express";
import type { AuthPayload } from "../middlewares/auth";

const router: IRouter = Router();

function parseId(param: string | string[]): number {
  const raw = Array.isArray(param) ? param[0] : param;
  return parseInt(raw, 10);
}

async function buildComment(comment: typeof commentsTable.$inferSelect, allComments: typeof commentsTable.$inferSelect[], allUsers: typeof usersTable.$inferSelect[]) {
  const author = allUsers.find(u => u.id === comment.authorId);
  const replies = allComments.filter(c => c.parentId === comment.id);
  return {
    id: comment.id,
    materialId: comment.materialId,
    authorId: comment.authorId,
    author: author ? {
      id: author.id,
      email: author.email,
      name: author.name,
      role: author.role,
      university: author.university,
      avatarUrl: author.avatarUrl,
      bio: author.bio,
      materialsCount: 0,
      createdAt: author.createdAt,
    } : null,
    content: comment.content,
    parentId: comment.parentId,
    replies: await Promise.all(replies.map(r => buildComment(r, allComments, allUsers))),
    createdAt: comment.createdAt,
    updatedAt: comment.updatedAt,
  };
}

router.get("/materials/:materialId/comments", async (req: Request, res: Response): Promise<void> => {
  const materialId = parseId(req.params.materialId);
  if (isNaN(materialId)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const allComments = await db.select().from(commentsTable)
    .where(eq(commentsTable.materialId, materialId));

  const authorIds = [...new Set(allComments.map(c => c.authorId))];
  const allUsers = authorIds.length > 0
    ? await db.select().from(usersTable).where(eq(usersTable.id, authorIds[0]))
        .then(async () => {
          const users = await db.select().from(usersTable);
          return users.filter(u => authorIds.includes(u.id));
        })
    : [];

  const topLevel = allComments.filter(c => c.parentId === null);
  const result = await Promise.all(topLevel.map(c => buildComment(c, allComments, allUsers)));
  res.json(result);
});

router.post("/materials/:materialId/comments", authMiddleware, async (req: Request, res: Response): Promise<void> => {
  const auth = (req as Request & { auth: AuthPayload }).auth;
  const materialId = parseId(req.params.materialId);
  if (isNaN(materialId)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const { content, parentId } = req.body;
  if (!content || typeof content !== "string") {
    res.status(400).json({ error: "Content required" }); return;
  }

  const [comment] = await db.insert(commentsTable).values({
    materialId,
    authorId: auth.userId,
    content,
    parentId: parentId ?? null,
  }).returning();

  const [author] = await db.select().from(usersTable).where(eq(usersTable.id, auth.userId));

  res.status(201).json({
    ...comment,
    author: author ? {
      id: author.id,
      email: author.email,
      name: author.name,
      role: author.role,
      university: author.university,
      avatarUrl: author.avatarUrl,
      bio: author.bio,
      materialsCount: 0,
      createdAt: author.createdAt,
    } : null,
    replies: [],
  });
});

router.patch("/comments/:id", authMiddleware, async (req: Request, res: Response): Promise<void> => {
  const auth = (req as Request & { auth: AuthPayload }).auth;
  const id = parseId(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [existing] = await db.select().from(commentsTable).where(eq(commentsTable.id, id));
  if (!existing) { res.status(404).json({ error: "Comment not found" }); return; }
  if (existing.authorId !== auth.userId && auth.role !== "admin") {
    res.status(403).json({ error: "Forbidden" }); return;
  }

  const { content } = req.body;
  if (!content) { res.status(400).json({ error: "Content required" }); return; }

  const [updated] = await db.update(commentsTable).set({ content }).where(eq(commentsTable.id, id)).returning();
  const [author] = await db.select().from(usersTable).where(eq(usersTable.id, updated.authorId));

  res.json({
    ...updated,
    author: author ? {
      id: author.id,
      email: author.email,
      name: author.name,
      role: author.role,
      university: author.university,
      avatarUrl: author.avatarUrl,
      bio: author.bio,
      materialsCount: 0,
      createdAt: author.createdAt,
    } : null,
    replies: [],
  });
});

router.delete("/comments/:id", authMiddleware, async (req: Request, res: Response): Promise<void> => {
  const auth = (req as Request & { auth: AuthPayload }).auth;
  const id = parseId(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [existing] = await db.select().from(commentsTable).where(eq(commentsTable.id, id));
  if (!existing) { res.status(404).json({ error: "Comment not found" }); return; }
  if (existing.authorId !== auth.userId && auth.role !== "admin") {
    res.status(403).json({ error: "Forbidden" }); return;
  }

  await db.delete(commentsTable).where(eq(commentsTable.id, id));
  res.sendStatus(204);
});

export default router;
