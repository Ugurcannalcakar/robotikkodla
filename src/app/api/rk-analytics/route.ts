import crypto from "crypto";
import fs from "fs";
import path from "path";
import os from "os";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const COOKIE_NAME = "rk_admin_session";
const STORE_PATH = path.join(os.tmpdir(), "rk_analytics_v1.json");
const REDIS_KEY = "rk_analytics_v1";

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

function getUpstashConfig(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL?.trim() ||
    process.env.KV_REST_API_URL?.trim();
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim() ||
    process.env.KV_REST_API_TOKEN?.trim();
  if (url && token) return { url, token };
  return null;
}

async function readStore(): Promise<{ store: AnalyticsStore; persistent: boolean }> {
  const upstash = getUpstashConfig();
  if (upstash) {
    try {
      const res = await fetch(`${upstash.url}/get/${REDIS_KEY}`, {
        headers: { Authorization: `Bearer ${upstash.token}` },
        cache: "no-store",
      });
      if (res.ok) {
        const json = (await res.json()) as { result?: string | null };
        if (json.result) {
          let parsed = JSON.parse(json.result) as Partial<AnalyticsStore> | string;
          if (typeof parsed === "string") {
            parsed = JSON.parse(parsed) as Partial<AnalyticsStore>;
          }
          return {
            persistent: true,
            store: {
              totalViews: parsed.totalViews ?? 0,
              allIps: Array.isArray(parsed.allIps) ? parsed.allIps : [],
              daily: parsed.daily ?? {},
              pages: parsed.pages ?? {},
              recent: Array.isArray(parsed.recent) ? parsed.recent : [],
            },
          };
        }
        return { persistent: true, store: getEmptyStore() };
      }
    } catch {
      // fall through to local fallback
    }
  }

  if (memoryStore) return { persistent: false, store: memoryStore };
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
      return { persistent: false, store: memoryStore };
    }
  } catch {
    // ignore fs errors
  }
  memoryStore = getEmptyStore();
  return { persistent: false, store: memoryStore };
}

async function writeStore(store: AnalyticsStore) {
  memoryStore = store;
  const upstash = getUpstashConfig();
  if (upstash) {
    try {
      await fetch(upstash.url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${upstash.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(["SET", REDIS_KEY, JSON.stringify(store)]),
        cache: "no-store",
      });
    } catch {
      // ignore redis write errors
    }
  }
  try {
    fs.writeFileSync(STORE_PATH, JSON.stringify(store), "utf8");
  } catch {
    // ignore fs errors on read-only environments
  }
}

function isAdminAuthenticated(token: string | undefined): boolean {
  const pw = process.env.ADMIN_PASSWORD?.trim();
  if (!pw || !token) return false;
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return false;
  const expStr = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!/^\d+$/.test(expStr) || !/^[a-f0-9]{64}$/.test(sig)) return false;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || Date.now() > exp) return false;
  const expected = crypto.createHmac("sha256", pw).update(`admin:${exp}`).digest("hex");
  return (
    sig.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
  );
}

function sanitizeVisitPath(raw: unknown): string | null {
  if (typeof raw !== "string") return "/";
  const trimmed = raw.trim().split(/[?#]/)[0];
  if (!trimmed) return "/";
  if (!trimmed.startsWith("/") || trimmed.length > 120) return null;
  if (!/^\/[a-zA-Z0-9\-_/.%]*$/.test(trimmed)) return null;
  if (trimmed === "/__proto__" || trimmed === "/constructor" || trimmed === "/prototype") {
    return null;
  }
  return trimmed;
}

function getIstanbulDateKey(date: Date = new Date()): string {
  return date.toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" });
}

function getIstanbulTimeText(date: Date = new Date()): string {
  return date.toLocaleTimeString("tr-TR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZone: "Europe/Istanbul",
  });
}

function extractClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    return xff.split(",")[0].trim().slice(0, 64);
  }
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim().slice(0, 64);
  return "127.0.0.1";
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as { path?: unknown };
    const visitPath = sanitizeVisitPath(body.path);
    if (!visitPath) {
      return NextResponse.json({ ok: false, error: "Invalid path" }, { status: 400 });
    }

    if (visitPath.startsWith("/rk-panel")) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    const ip = extractClientIp(req);
    const ua = req.headers.get("user-agent") ?? "";
    const device = /mobile|android|iphone|ipad/i.test(ua) ? "Mobil" : "Masaüstü";
    const now = new Date();
    const today = getIstanbulDateKey(now);

    const { store } = await readStore();
    store.totalViews += 1;

    if (!store.allIps.includes(ip)) {
      store.allIps = [...store.allIps.slice(-5000), ip];
    }

    if (!Object.prototype.hasOwnProperty.call(store.daily, today)) {
      store.daily[today] = { views: 0, ips: [] };
    }
    store.daily[today].views += 1;
    if (!store.daily[today].ips.includes(ip) && store.daily[today].ips.length < 5000) {
      store.daily[today].ips.push(ip);
    }

    const dayKeys = Object.keys(store.daily).sort();
    if (dayKeys.length > 30) {
      for (const oldKey of dayKeys.slice(0, dayKeys.length - 30)) {
        delete store.daily[oldKey];
      }
    }

    const prevCount = Object.prototype.hasOwnProperty.call(store.pages, visitPath)
      ? store.pages[visitPath]
      : 0;
    store.pages[visitPath] = prevCount + 1;
    const pageEntries = Object.entries(store.pages);
    if (pageEntries.length > 100) {
      const pruned = pageEntries
        .sort((a, b) => b[1] - a[1])
        .slice(0, 100);
      store.pages = Object.fromEntries(pruned);
    }

    store.recent = [
      {
        time: getIstanbulTimeText(now),
        ip,
        path: visitPath,
        device,
      },
      ...store.recent.slice(0, 24),
    ];

    await writeStore(store);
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

  const { store, persistent } = await readStore();
  const today = getIstanbulDateKey();
  const todayBucket = store.daily[today] ?? { views: 0, ips: [] };

  const last7Days: { date: string; views: number; uniqueIps: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = getIstanbulDateKey(new Date(Date.now() - i * 86400000));
    const b = store.daily[d];
    last7Days.push({
      date: d.slice(5),
      views: b?.views ?? 0,
      uniqueIps: b?.ips.length ?? 0,
    });
  }

  const topPages = Object.entries(store.pages)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([page, count]) => ({ page, count }));

  return NextResponse.json(
    {
      persistent,
      totalViews: store.totalViews,
      totalUniqueIps: store.allIps.length,
      todayViews: todayBucket.views,
      todayUniqueIps: todayBucket.ips.length,
      last7Days,
      topPages,
      recentVisitors: store.recent,
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
