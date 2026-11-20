import BlogView from "./BlogView";
import { getPosts } from "@/lib/wordpress";

// Content is managed in WordPress: admin.tjsec.ac.in → Posts
// (the newest posts also fill the home page's "Read Our Latest News" cards).
export default async function BlogPage() {
  return <BlogView posts={await getPosts()} />;
}
