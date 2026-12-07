import { mkdir, writeFile } from "fs/promises";
import path from "path";

const limit = 8 * 1024 * 1024;

export async function POST(request: Request) {
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return Response.json({ error: "Choose a file." }, { status: 400 });
  if (file.size > limit) return Response.json({ error: "Files must be 8 MB or smaller." }, { status: 400 });
  const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "-") || "asset";
  const name = `${Date.now()}-${safe}`;
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return Response.json({ url: `/uploads/${name}` });
}
