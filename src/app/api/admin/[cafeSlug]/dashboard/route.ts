import { NextRequest, NextResponse } from "next/server";
import { isAuthenticatedForCafe } from "@/lib/auth";
import { getDashboardData } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ cafeSlug: string }> }
) {
  try {
    const { cafeSlug } = await context.params;
    if (!(await isAuthenticatedForCafe(cafeSlug))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = await getDashboardData(cafeSlug);
    if (!payload) {
      return NextResponse.json({ error: "Cafe not found" }, { status: 404 });
    }

    return NextResponse.json(payload);
  } catch (err) {
    console.error("Dashboard GET error:", err);
    return NextResponse.json({ error: "Failed to load dashboard data" }, { status: 500 });
  }
}
