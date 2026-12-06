import { SiteShell } from "@/components/site/SiteShell";

export const metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return <SiteShell view="checkout" />;
}
