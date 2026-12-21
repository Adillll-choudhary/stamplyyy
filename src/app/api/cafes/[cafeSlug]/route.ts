import { NextRequest, NextResponse } from "next/server";
import { isAuthenticatedForCafe } from "@/lib/auth";
import { getCafeBySlug, updateCafeSettings } from "@/lib/db";
import { updateCafeSchema } from "@/lib/validation";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ cafeSlug: string }> }
) {
  try {
    const { cafeSlug } = await context.params;
    const cafe = await getCafeBySlug(cafeSlug);
    if (!cafe) {
      return NextResponse.json({ error: "Cafe not found" }, { status: 404 });
    }
    return NextResponse.json({ cafe });
  } catch (err) {
    console.error("GET cafe error:", err);
    return NextResponse.json({ error: "Failed to load cafe" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ cafeSlug: string }> }
) {
  try {
    const { cafeSlug } = await context.params;
    if (!(await isAuthenticatedForCafe(cafeSlug))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = updateCafeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid settings", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const updated = await updateCafeSettings(cafeSlug, {
      ...parsed.data,
      logo_url: parsed.data.logo_url === "" ? null : parsed.data.logo_url ?? undefined,
    });

    if (!updated) {
      return NextResponse.json({ error: "Cafe not found" }, { status: 404 });
    }

    return NextResponse.json({ cafe: updated });
  } catch (err) {
    console.error("PATCH cafe error:", err);
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
