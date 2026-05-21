import { Router, type IRouter } from "express";
import { eq, ilike, sql } from "drizzle-orm";
import { db, subjectsTable, materialsTable } from "@workspace/db";
import { authMiddleware, adminMiddleware } from "../middlewares/auth";
import type { Request, Response } from "express";

const router: IRouter = Router();

router.get("/subjects", async (req: Request, res: Response): Promise<void> => {
  const { search } = req.query;
  let query = db.select({
    id: subjectsTable.id,
    name: subjectsTable.name,
    code: subjectsTable.code,
    description: subjectsTable.description,
    materialsCount: sql<number>`cast(count(${materialsTable.id}) as int)`,
  })
    .from(subjectsTable)
    .leftJoin(materialsTable, eq(materialsTable.subjectId, subjectsTable.id))
    .groupBy(subjectsTable.id);

  if (search && typeof search === "string") {
    const subjects = await db.select({
      id: subjectsTable.id,
      name: subjectsTable.name,
      code: subjectsTable.code,
      description: subjectsTable.description,
      materialsCount: sql<number>`cast(count(${materialsTable.id}) as int)`,
    })
      .from(subjectsTable)
      .leftJoin(materialsTable, eq(materialsTable.subjectId, subjectsTable.id))
      .where(ilike(subjectsTable.name, `%${search}%`))
      .groupBy(subjectsTable.id);
    res.json(subjects);
    return;
  }

  const subjects = await query;
  res.json(subjects);
});

router.post("/subjects", authMiddleware, adminMiddleware, async (req: Request, res: Response): Promise<void> => {
  const { name, code, description } = req.body;
  if (!name || !code) {
    res.status(400).json({ error: "Name and code required" });
    return;
  }
  const [subject] = await db.insert(subjectsTable).values({ name, code, description }).returning();
  res.status(201).json({ ...subject, materialsCount: 0 });
});

router.get("/subjects/:id", async (req: Request, res: Response): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }
  const [subject] = await db.select({
    id: subjectsTable.id,
    name: subjectsTable.name,
    code: subjectsTable.code,
    description: subjectsTable.description,
    materialsCount: sql<number>`cast(count(${materialsTable.id}) as int)`,
  })
    .from(subjectsTable)
    .leftJoin(materialsTable, eq(materialsTable.subjectId, subjectsTable.id))
    .where(eq(subjectsTable.id, id))
    .groupBy(subjectsTable.id);
  if (!subject) {
    res.status(404).json({ error: "Subject not found" });
    return;
  }
  res.json(subject);
});

export default router;
