import { loadStudioOverview } from "@/lib/studio-data";
import { StudioShowcase } from "@/components/StudioShowcase";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const data = loadStudioOverview();
  return <StudioShowcase data={data} />;
}
