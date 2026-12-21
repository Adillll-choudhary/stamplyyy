import { getDashboardData, getDataMode, listCafes } from "@/lib/db";
import { HomeShowcaseClient } from "@/components/HomeShowcaseClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const cafes = await listCafes();
  const mode = getDataMode();

  const cinnacin = cafes.find((c) => c.slug === "cinnacin") || cafes[0];
  const brew = cafes.find((c) => c.slug === "brew") || cafes[1] || cafes[0];
  const verdant = cafes.find((c) => c.slug === "verdant") || cafes[2] || cafes[0];

  const cinnacinData = await getDashboardData(cinnacin.slug);
  const leaderboardSample = cinnacinData?.customers ?? [];

  return (
    <HomeShowcaseClient
      mode={mode}
      cinnacin={cinnacin}
      brew={brew}
      verdant={verdant}
      leaderboardSample={leaderboardSample}
    />
  );
}
