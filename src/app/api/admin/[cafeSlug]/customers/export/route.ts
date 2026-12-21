import { NextRequest, NextResponse } from "next/server";
import { isAuthenticatedForCafe } from "@/lib/auth";
import { getDashboardData } from "@/lib/db";
import { csvEscape, todayISODate } from "@/lib/validation";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ cafeSlug: string }> }
) {
  try {
    const { cafeSlug } = await context.params;
    if (!(await isAuthenticatedForCafe(cafeSlug))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await getDashboardData(cafeSlug);
    if (!data) {
      return NextResponse.json({ error: "Cafe not found" }, { status: 404 });
    }

    const headers = [
      "Full Name",
      "WhatsApp Phone",
      "Date of Birth",
      "WhatsApp Opt-In",
      "Visit Count",
      "Last Visit Date",
      "Joined At",
    ];

    const rows = data.customers.map((c) =>
      [
        csvEscape(c.full_name),
        csvEscape(c.phone),
        csvEscape(c.dob),
        csvEscape(c.whatsapp_opt_in ? "Yes" : "No"),
        csvEscape(c.visit_count),
        csvEscape(c.last_visit_date),
        csvEscape(c.created_at.slice(0, 10)),
      ].join(",")
    );

    const csv = [headers.join(","), ...rows].join("\r\n");

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${cafeSlug}-customers-${todayISODate()}.csv"`,
      },
    });
  } catch (err) {
    console.error("CSV export error:", err);
    return NextResponse.json({ error: "Export failed" }, { status: 500 });
  }
}
