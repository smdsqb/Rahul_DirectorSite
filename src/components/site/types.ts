export type Post = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  tier: "free" | "premium" | string;
  readMinutes: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Order = {
  id: string;
  uid: string;
  email: string;
  name: string;
  utr: string;
  amount: number;
  status: "pending" | "verified" | "rejected";
  note: string;
  createdAt: string;
};

export type SiteView = "home" | "notes" | "work" | "premium" | "checkout" | "about" | "studio";
