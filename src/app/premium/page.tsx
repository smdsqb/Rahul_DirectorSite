import { SiteShell } from "@/components/site/SiteShell";

export const metadata = {
  title: "The Cutting Room",
  description:
    "The paid lesson library of RCU Studios: long-form craft lessons, worksheets and real production breakdowns.",
};

export default function PremiumPage() {
  return <SiteShell view="premium" />;
}
