import Link from "next/link";
import { notFound } from "next/navigation";
import PostContent from "./PostContent";
import { POST_FALLBACK_IMAGE } from "../PostCard";
import { getPost, getPosts } from "@/lib/wordpress";
import { formatDate } from "@/lib/events";

const RECENT_POSTS = 5;

// No post is built ahead of time: each is rendered on its first visit and then
// refreshed like the rest of the site (see lib/wordpress.js).
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return {
    title: `${post.title} – T.J.S Engineering College`,
    description: post.excerpt,
    openGraph: { title: post.title, description: post.excerpt, images: post.image ? [post.image.url] : [] },
  };
}

// Content is managed in WordPress: admin.tjsec.ac.in → Posts
export default async function BlogPost({ params }) {
  const { slug } = await params;
  const [post, posts] = await Promise.all([getPost(slug), getPosts()]);
  if (!post) notFound();
  const recent = posts.filter((p) => p.slug !== post.slug).slice(0, RECENT_POSTS);

  return (
    <>
      <section className="tjs-subpage-banner" style={{ backgroundImage: "url(/assets/images/about_bg.jpg)" }}>
        <h1>Blog &amp; News</h1>
        <nav className="tjs-subpage-crumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <Link href="/blog">Blog &amp; News</Link>
          <span>/</span>
          <span className="tjs-post-crumb-title">{post.title}</span>
        </nav>
      </section>

      <div className="tjs-dept-page">
        <div className={"tjs-post-layout" + (recent.length ? "" : " is-single")}>
          <article className="tjs-post">
            {post.image && <img className="tjs-post-cover" src={post.image.url} alt={post.image.alt || post.title} />}
            <div className="tjs-post-meta">
              {post.categories.length > 0 && (
                <span>
                  <i className="ri-price-tag-3-line"></i>
                  {post.categories.map((c) => c.name).join(", ")}
                </span>
              )}
              <span>
                <i className="ri-calendar-line"></i>
                {formatDate(post.date)}
              </span>
            </div>
            <h2 className="tjs-post-title">{post.title}</h2>
            <PostContent html={post.content} />
            <Link className="tjs-post-back" href="/blog">
              <i className="ri-arrow-left-line"></i> All news &amp; blog posts
            </Link>
          </article>

          {recent.length > 0 && (
            <aside className="tjs-post-aside">
              <h4>Recent Posts</h4>
              <ul>
                {recent.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/blog/${p.slug}`}>
                      <img loading="lazy" src={p.image?.url || POST_FALLBACK_IMAGE} alt="" />
                      <span>
                        <strong>{p.title}</strong>
                        <small>
                          <i className="ri-calendar-line"></i> {formatDate(p.date)}
                        </small>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </aside>
          )}
        </div>
      </div>
    </>
  );
}
