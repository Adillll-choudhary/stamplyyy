import { NextRequest, NextResponse } from "next/server";
import { isCronAuthorized } from "@/lib/auth";
import { runAutomatedOffers } from "@/lib/offers";

async function handleCron(req: NextRequest) {
  if (!isCronAuthorized(req.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const cafeSlug = req.nextUrl.searchParams.get("cafe") || undefined;
    const summary = await runAutomatedOffers({ cafeSlug });
    return NextResponse.json(summary);
  } catch (err) {
    console.error("Cron send-offers error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Cron execution failed" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  return handleCron(req);
}

export async function POST(req: NextRequest) {
  return handleCron(req);
}
