import { NextRequest, NextResponse } from "next/server";
import { isAuthenticatedForCafe } from "@/lib/auth";
import { runAutomatedOffers } from "@/lib/offers";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ cafeSlug: string }> }
) {
  try {
    const { cafeSlug } = await context.params;
    if (!(await isAuthenticatedForCafe(cafeSlug))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Always safe dry-run from the dashboard button
    const summary = await runAutomatedOffers({
      cafeSlug,
      forceDryRun: true,
    });

    return NextResponse.json(summary);
  } catch (err) {
    console.error("Test cron error:", err);
    return NextResponse.json({ error: "Failed to run automation preview" }, { status: 500 });
  }
}
