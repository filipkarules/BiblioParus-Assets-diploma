import { Router, type IRouter } from "express";
import { db, usersTable, materialsTable, subjectsTable, commentsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import type { Request, Response } from "express";

const router: IRouter = Router();

router.get("/stats/dashboard", async (_req: Request, res: Response): Promise<void> => {
  const [totalMaterialsResult] = await db.select({ count: sql<number>`cast(count(*) as int)` }).from(materialsTable);
  const [totalUsersResult] = await db.select({ count: sql<number>`cast(count(*) as int)` }).from(usersTable);
  const [totalSubjectsResult] = await db.select({ count: sql<number>`cast(count(*) as int)` }).from(subjectsTable);
  const [totalCommentsResult] = await db.select({ count: sql<number>`cast(count(*) as int)` }).from(commentsTable);
  const [publishedResult] = await db.select({ count: sql<number>`cast(count(*) as int)` }).from(materialsTable).where(eq(materialsTable.status, "published"));
  const [avgRatingResult] = await db.select({ avg: sql<number>`coalesce(avg(average_rating), 0)` }).from(materialsTable).where(eq(materialsTable.status, "published"));
  const [newMaterialsResult] = await db.select({ count: sql<number>`cast(count(*) as int)` }).from(materialsTable).where(sql`created_at >= now() - interval '7 days'`);
  const [newUsersResult] = await db.select({ count: sql<number>`cast(count(*) as int)` }).from(usersTable).where(sql`created_at >= now() - interval '7 days'`);

  res.json({
    totalMaterials: totalMaterialsResult.count,
    totalUsers: totalUsersResult.count,
    totalSubjects: totalSubjectsResult.count,
    totalComments: totalCommentsResult.count,
    publishedMaterials: publishedResult.count,
    avgRating: Math.round((avgRatingResult.avg ?? 0) * 10) / 10,
    newMaterialsThisWeek: newMaterialsResult.count,
    newUsersThisWeek: newUsersResult.count,
  });
});

router.get("/stats/subjects", async (_req: Request, res: Response): Promise<void> => {
  const rows = await db.select({
    subjectId: subjectsTable.id,
    subjectName: subjectsTable.name,
    count: sql<number>`cast(count(${materialsTable.id}) as int)`,
  })
    .from(subjectsTable)
    .leftJoin(materialsTable, eq(materialsTable.subjectId, subjectsTable.id))
    .groupBy(subjectsTable.id, subjectsTable.name)
    .orderBy(sql`count(${materialsTable.id}) desc`);
  res.json(rows);
});

export default router;
