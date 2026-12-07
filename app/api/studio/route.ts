import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

const file = path.join(process.cwd(), "data", "studio.json");

function isStudio(value: unknown): value is { pages: unknown[] } {
  return typeof value === "object" && value !== null && Array.isArray((value as { pages?: unknown }).pages);
}

export async function GET() {
  try {
    const raw = await readFile(file, "utf8");
    return new Response(raw, { headers: { "content-type": "application/json" } });
  } catch {
    return Response.json({ error: "No studio file yet." }, { status: 404 });
  }
}

export async function PUT(request: Request) {
  const body: unknown = await request.json();
  if (!isStudio(body)) return Response.json({ error: "The studio file needs a page list." }, { status: 400 });
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(body));
  return Response.json({ ok: true });
}
