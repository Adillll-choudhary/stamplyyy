import { NextRequest, NextResponse } from "next/server";
import { recordCustomerCheckin } from "@/lib/db";
import { checkinSchema } from "@/lib/validation";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ cafeSlug: string }> }
) {
  try {
    const { cafeSlug } = await context.params;
    const body = await req.json();
    const parsed = checkinSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Please check your details",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const { full_name, phone, dob_year, dob_month, dob_day, whatsapp_opt_in } = parsed.data;
    const dob = `${dob_year}-${String(dob_month).padStart(2, "0")}-${String(dob_day).padStart(2, "0")}`;

    const result = await recordCustomerCheckin(cafeSlug, {
      full_name,
      phone,
      dob,
      whatsapp_opt_in,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "Cafe not found") {
      return NextResponse.json({ error: "Cafe not found" }, { status: 404 });
    }
    console.error("Check-in error:", err);
    return NextResponse.json(
      { error: "Unable to complete check-in right now. Please try again." },
      { status: 500 }
    );
  }
}
