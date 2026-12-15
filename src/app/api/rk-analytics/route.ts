import crypto from "crypto";
import fs from "fs";
import path from "path";
import os from "os";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const COOKIE_NAME = "rk_admin_session";
const STORE_PATH = path.join(os.tmpdir(), "rk_analytics_v1.json");

interface DailyBucket {
  views: number;
  ips: string[];
}

interface RecentVisit {
  time: string;
  ip: string;
  path: string;
  device: string;
}

interface AnalyticsStore {
  totalViews: number;
  allIps: string[];
  daily: Record<string, DailyBucket>;
  pages: Record<string, number>;
  recent: RecentVisit[];
}

let memoryStore: AnalyticsStore | null = null;

function getEmptyStore(): AnalyticsStore {
  return {
    totalViews: 0,
    allIps: [],
    daily: {},
    pages: {},
    recent: [],
  };
}

function readStore(): AnalyticsStore {
  if (memoryStore) return memoryStore;
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, "utf8");
      const parsed = JSON.parse(raw) as Partial<AnalyticsStore>;
      memoryStore = {
        totalViews: parsed.totalViews ?? 0,
        allIps: Array.isArray(parsed.allIps) ? parsed.allIps : [],
        daily: parsed.daily ?? {},
        pages: parsed.pages ?? {},
        recent: Array.isArray(parsed.recent) ? parsed.recent : [],
      };
      return memoryStore;
    }
  } catch {
    // ignore fs errors
  }
  memoryStore = getEmptyStore();
  return memoryStore;
}

function writeStore(store: AnalyticsStore) {
  memoryStore = store;
  try {
    fs.writeFileSync(STORE_PATH, JSON.stringify(store), "utf8");
  } catch {
    // ignore fs errors on read-only environments
  }
}

function isAdminAuthenticated(token: string | undefined): boolean {
  const pw = process.env.ADMIN_PASSWORD?.trim();
  if (!pw || !token) return false;
  const payload = `admin:${Math.floor(Date.now() / (1000 * 60 * 60 * 12))}`;
  const expected = crypto.createHmac("sha256", pw).update(payload).digest("hex");
  return (
    token.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(token), Buffer.from(expected))
  );
}

function extractClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    return xff.split(",")[0].trim();
  }
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "127.0.0.1";
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as { path?: string };
    const visitPath = typeof body.path === "string" && body.path ? body.path : "/";

    // Skip tracking private admin panel hits
    if (visitPath.startsWith("/rk-panel")) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    const ip = extractClientIp(req);
    const ua = req.headers.get("user-agent") ?? "";
    const device = /mobile|android|iphone|ipad/i.test(ua) ? "Mobil" : "Masaüstü";
    const today = new Date().toISOString().slice(0, 10);

    const store = readStore();
    store.totalViews += 1;

    if (!store.allIps.includes(ip)) {
      store.allIps = [...store.allIps.slice(-5000), ip];
    }

    if (!store.daily[today]) {
      store.daily[today] = { views: 0, ips: [] };
    }
    store.daily[today].views += 1;
    if (!store.daily[today].ips.includes(ip)) {
      store.daily[today].ips.push(ip);
    }

    // Keep last 30 days
    const dayKeys = Object.keys(store.daily).sort();
    if (dayKeys.length > 30) {
      for (const oldKey of dayKeys.slice(0, dayKeys.length - 30)) {
        delete store.daily[oldKey];
      }
    }

    store.pages[visitPath] = (store.pages[visitPath] ?? 0) + 1;
    store.recent = [
      {
        time: new Date().toLocaleTimeString("tr-TR", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
        ip,
        path: visitPath,
        device,
      },
      ...store.recent.slice(0, 24),
    ];

    writeStore(store);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!isAdminAuthenticated(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const store = readStore();
  const today = new Date().toISOString().slice(0, 10);
  const todayBucket = store.daily[today] ?? { views: 0, ips: [] };

  // Build last 7 days array
  const last7Days: { date: string; views: number; uniqueIps: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    const b = store.daily[d];
    last7Days.push({
      date: d.slice(5), // MM-DD
      views: b?.views ?? 0,
      uniqueIps: b?.ips.length ?? 0,
    });
  }

  const topPages = Object.entries(store.pages)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([page, count]) => ({ page, count }));

  return NextResponse.json({
    totalViews: store.totalViews,
    totalUniqueIps: store.allIps.length,
    todayViews: todayBucket.views,
    todayUniqueIps: todayBucket.ips.length,
    last7Days,
    topPages,
    recentVisitors: store.recent,
  });
}
