import { SiteShell } from "@/components/site/SiteShell";

/**
 * Private studio entrance. Not linked in the main navigation —
 * only Rahul opens this URL directly:
 *   https://directedbyrahul.vercel.app/studio
 */
export default function StudioPage() {
  return <SiteShell view="studio" />;
}
