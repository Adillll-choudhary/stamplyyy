import { notFound } from "next/navigation";
import { getCafeBySlug } from "@/lib/db";
import { CheckinClient } from "@/components/CheckinClient";

export const dynamic = "force-dynamic";

export default async function CafeCheckinPage({
  params,
}: {
  params: Promise<{ cafeSlug: string }>;
}) {
  const { cafeSlug } = await params;
  const cafe = await getCafeBySlug(cafeSlug);
  if (!cafe) {
    notFound();
  }

  return <CheckinClient cafe={cafe} />;
}
