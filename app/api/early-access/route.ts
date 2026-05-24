import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "early-access.json");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Entry = {
  email: string;
  role: string;
  jurisdiction: string;
  receivedAt: string;
  ip?: string;
};

async function readAll(): Promise<Entry[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    return JSON.parse(raw) as Entry[];
  } catch {
    return [];
  }
}

async function writeAll(entries: Entry[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(entries, null, 2), "utf8");
}

export async function POST(request: Request) {
  let payload: { email?: string; role?: string; jurisdiction?: string };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const email = (payload.email ?? "").trim().toLowerCase();
  const role = (payload.role ?? "").trim();
  const jurisdiction = (payload.jurisdiction ?? "").trim();

  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Please provide a valid email." }, { status: 400 });
  }
  if (!role) {
    return NextResponse.json({ error: "Please select your role." }, { status: 400 });
  }
  if (!jurisdiction) {
    return NextResponse.json(
      { error: "Please select your primary jurisdiction." },
      { status: 400 },
    );
  }

  const entry: Entry = {
    email,
    role,
    jurisdiction,
    receivedAt: new Date().toISOString(),
    ip:
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined,
  };

  try {
    const all = await readAll();
    if (all.some((e) => e.email === email)) {
      return NextResponse.json(
        { ok: true, deduped: true, message: "You're already on the list." },
        { status: 200 },
      );
    }
    all.push(entry);
    await writeAll(all);
  } catch (err) {
    return NextResponse.json(
      { error: "Could not write request. Please try again." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}
