import { SiteShell } from "@/components/site/SiteShell";

export const metadata = {
  title: "Set Notes",
  description:
    "Free craft notes on scriptwriting, directing and production, written by a working assistant director.",
};

export default function NotesPage() {
  return <SiteShell view="notes" />;
}
