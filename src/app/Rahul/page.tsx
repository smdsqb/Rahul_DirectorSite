import { SiteShell } from "@/components/site/SiteShell";

/**
 * Private admin entrance. Not linked anywhere on the public site —
 * only Rahul opens this URL directly:
 *   https://directedbyrahul.vercel.app/Rahul
 */
export default function StudioEntrance() {
  return <SiteShell initialView="studio" />;
}
