import { Router, type IRouter } from "express";
import { db, materialsTable } from "@workspace/db";
import { sql } from "drizzle-orm";
import type { Request, Response } from "express";

const router: IRouter = Router();

router.get("/tags", async (_req: Request, res: Response): Promise<void> => {
  const rows = await db.execute(sql`
    SELECT tag, cast(count(*) as int) as count
    FROM materials m, unnest(m.tags) as tag
    WHERE m.status = 'published'
    GROUP BY tag
    ORDER BY count DESC
    LIMIT 50
  `);
  const tags = (rows.rows as { tag: string; count: number }[]).map((r) => ({
    name: r.tag,
    count: r.count,
  }));
  res.json(tags);
});

export default router;
