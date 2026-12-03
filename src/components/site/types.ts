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

export type SiteView = "home" | "notes" | "premium" | "about" | "studio";
