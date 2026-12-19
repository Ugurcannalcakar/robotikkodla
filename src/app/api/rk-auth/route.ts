import crypto from "crypto";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const COOKIE_NAME = "rk_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const RATE_WINDOW_MS = 1000 * 60 * 15; // 15 minutes
const MAX_FAILED_ATTEMPTS = 10;

const failedAttempts = new Map<string, { count: number; resetAt: number }>();

function signToken(secret: string): string {
  const exp = Date.now() + SESSION_TTL_MS;
  const sig = crypto.createHmac("sha256", secret).update(`admin:${exp}`).digest("hex");
  return `${exp}.${sig}`;
}

function verifyToken(token: string | undefined, secret: string): boolean {
  if (!token) return false;
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return false;
  const expStr = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!/^\d+$/.test(expStr) || !/^[a-f0-9]{64}$/.test(sig)) return false;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || Date.now() > exp) return false;
  const expected = crypto.createHmac("sha256", secret).update(`admin:${exp}`).digest("hex");
  return (
    sig.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
  );
}

function getClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim().slice(0, 64);
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim().slice(0, 64);
  return "127.0.0.1";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = failedAttempts.get(ip);
  if (!entry) return false;
  if (now > entry.resetAt) {
    failedAttempts.delete(ip);
    return false;
  }
  return entry.count >= MAX_FAILED_ATTEMPTS;
}

function recordFailedAttempt(ip: string) {
  const now = Date.now();
  if (failedAttempts.size > 1000) {
    for (const [k, v] of failedAttempts.entries()) {
      if (now > v.resetAt) failedAttempts.delete(k);
    }
  }
  const entry = failedAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    failedAttempts.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function getSecret(): string | null {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw || pw.trim().length === 0) return null;
  return pw.trim();
}

export async function GET() {
  const secret = getSecret();
  if (!secret) {
    return NextResponse.json(
      { authenticated: false, configured: false },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  }
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  const authenticated = verifyToken(token, secret);

  return NextResponse.json(
    { authenticated, configured: true },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}

export async function POST(req: Request) {
  const secret = getSecret();
  if (!secret) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        error:
          "Sunucuda ADMIN_PASSWORD ortam değişkeni tanımlı değil. Vercel → Settings → Environment Variables bölümünden ADMIN_PASSWORD ekleyip yeniden deploy edin.",
      },
      { status: 503 }
    );
  }

  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { ok: false, error: "Çok fazla başarısız deneme. Lütfen 15 dakika sonra tekrar deneyin." },
      { status: 429 }
    );
  }

  let body: { password?: string } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Geçersiz istek." }, { status: 400 });
  }

  const provided = typeof body.password === "string" ? body.password : "";
  const a = crypto.createHash("sha256").update(provided).digest();
  const b = crypto.createHash("sha256").update(secret).digest();
  const valid = crypto.timingSafeEqual(a, b);

  if (!valid) {
    recordFailedAttempt(ip);
    return NextResponse.json({ ok: false, error: "Şifre hatalı." }, { status: 401 });
  }

  failedAttempts.delete(ip);
  const token = signToken(secret);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
