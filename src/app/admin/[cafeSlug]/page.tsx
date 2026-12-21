import { notFound } from "next/navigation";
import { isAuthenticatedForCafe } from "@/lib/auth";
import { getCafeBySlug, getDashboardData, listCafes } from "@/lib/db";
import { AdminDashboard } from "@/components/AdminDashboard";
import { AdminLogin } from "@/components/AdminLogin";

export const dynamic = "force-dynamic";

export default async function CafeAdminPage({
  params,
}: {
  params: Promise<{ cafeSlug: string }>;
}) {
  const { cafeSlug } = await params;
  const cafe = await getCafeBySlug(cafeSlug);
  if (!cafe) {
    notFound();
  }

  const authed = await isAuthenticatedForCafe(cafe.slug);
  if (!authed) {
    return <AdminLogin cafe={cafe} />;
  }

  const [dashboardData, allCafes] = await Promise.all([
    getDashboardData(cafe.slug),
    listCafes(),
  ]);

  if (!dashboardData) {
    notFound();
  }

  return <AdminDashboard initialData={dashboardData} allCafes={allCafes} />;
}
