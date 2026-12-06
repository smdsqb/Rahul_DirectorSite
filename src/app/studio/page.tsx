import { SiteShell } from "@/components/site/SiteShell";

/**
 * Private studio entrance. Not linked in the main navigation —
 * only Rahul opens this URL directly:
 *   https://directedbyrahul.vercel.app/studio
 * Kept out of search results on purpose.
 */
export const metadata = {
  title: "Studio",
  robots: { index: false, follow: false },
};

export default function StudioPage() {
  return <SiteShell view="studio" />;
}
