import { NextRequest, NextResponse } from "next/server";
import { isAuthenticatedForCafe } from "@/lib/auth";
import { findCouponsByQuery, redeemCouponByCode } from "@/lib/db";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ cafeSlug: string }> }
) {
  try {
    const { cafeSlug } = await context.params;
    if (!(await isAuthenticatedForCafe(cafeSlug))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const q = req.nextUrl.searchParams.get("q") || "";
    const matches = await findCouponsByQuery(cafeSlug, q);
    return NextResponse.json({ coupons: matches });
  } catch (err) {
    console.error("Coupon lookup error:", err);
    return NextResponse.json({ error: "Lookup failed" }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ cafeSlug: string }> }
) {
  try {
    const { cafeSlug } = await context.params;
    if (!(await isAuthenticatedForCafe(cafeSlug))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await req.json()) as { code?: string; redeemed_by?: string };
    if (!body.code || !body.code.trim()) {
      return NextResponse.json({ error: "Coupon code is required." }, { status: 400 });
    }

    const result = await redeemCouponByCode(
      cafeSlug,
      body.code,
      body.redeemed_by || "Cafe Staff"
    );

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json({ coupon: result.coupon });
  } catch (err) {
    console.error("Coupon redeem error:", err);
    return NextResponse.json({ error: "Redemption failed" }, { status: 500 });
  }
}
