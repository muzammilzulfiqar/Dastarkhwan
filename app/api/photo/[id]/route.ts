import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  const { id } = await ctx.params;
  const sql = await db();
  const rows = await sql`SELECT mime, data FROM photos WHERE id = ${id} AND user_id = ${user.id}`;
  if (!rows.length) return new Response("Not found", { status: 404 });
  const buf = Buffer.from(rows[0].data as string, "base64");
  return new Response(buf, {
    headers: {
      "Content-Type": rows[0].mime as string,
      // photo ids are immutable (a new photo gets a new id)
      "Cache-Control": "private, max-age=31536000, immutable",
    },
  });
}
