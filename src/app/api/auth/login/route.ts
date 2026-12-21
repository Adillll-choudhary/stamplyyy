import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  verifyPasscode,
} from "@/lib/auth";
import { getCafeBySlug } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { cafeSlug?: string; passcode?: string };
    const cafeSlug = (body.cafeSlug || "").toLowerCase().trim();
    const passcode = body.passcode || "";

    if (!cafeSlug || !passcode) {
      return NextResponse.json(
        { error: "Cafe slug and passcode are required." },
        { status: 400 }
      );
    }

    const cafe = await getCafeBySlug(cafeSlug, true);
    if (!cafe) {
      return NextResponse.json({ error: "Cafe not found." }, { status: 404 });
    }

    if (!verifyPasscode(passcode, cafe.admin_passcode)) {
      return NextResponse.json(
        { error: "Incorrect passcode. Please try again." },
        { status: 401 }
      );
    }

    const token = createSessionToken(cafe.slug);
    const res = NextResponse.json({ ok: true, cafeSlug: cafe.slug });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Authentication failed." }, { status: 500 });
  }
}
