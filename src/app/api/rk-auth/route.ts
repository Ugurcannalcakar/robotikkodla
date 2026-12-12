import crypto from "crypto";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const COOKIE_NAME = "rk_admin_session";

function signToken(secret: string): string {
  const payload = `admin:${Math.floor(Date.now() / (1000 * 60 * 60 * 12))}`;
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

function getSecret(): string | null {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw || pw.trim().length === 0) return null;
  return pw.trim();
}

export async function GET() {
  const secret = getSecret();
  if (!secret) {
    return NextResponse.json({ authenticated: false, configured: false });
  }
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  const expected = signToken(secret);
  const authenticated =
    Boolean(token) &&
    token!.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(token!), Buffer.from(expected));

  return NextResponse.json({ authenticated, configured: true });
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

  let body: { password?: string } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Geçersiz istek." }, { status: 400 });
  }

  const provided = typeof body.password === "string" ? body.password : "";
  const a = Buffer.from(provided);
  const b = Buffer.from(secret);
  const valid = a.length === b.length && crypto.timingSafeEqual(a, b);

  if (!valid) {
    return NextResponse.json({ ok: false, error: "Şifre hatalı." }, { status: 401 });
  }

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
