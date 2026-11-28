import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { CtaBand, PageHero, Section } from "@/components/site/SiteLayout";
import { useBlogPosts } from "@/lib/queries";
import { formatBlogDate } from "@/lib/blog-format";
import { useSeo } from "@/lib/seo";

function BlogsPage() {
  useSeo({
    title: "Blogs",
    description:
      "Guides on sewage treatment plants, MBBR technology, STP sizing and installation from the PESPL team.",
  });
  const posts = useBlogPosts();
  return (
    <>
      <PageHero
        eyebrow="Blogs"
        title="Insights on sewage and wastewater treatment"
        intro="Practical guides from the PESPL team on STP, ETP and WTP planning."
      />
      <Section>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <article key={post.slug} className="group flex flex-col border bg-card">
              {post.cover_image && (
                <Link to={`/blogs/${post.slug}`} className="block aspect-[16/10] overflow-hidden bg-secondary">
                  <img
                    src={post.cover_image}
                    alt={post.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </Link>
              )}
              <div className="flex flex-1 flex-col p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-accent">
                  {post.category}
                </p>
                <h2 className="mt-2 text-xl font-bold leading-snug">
                  <Link to={`/blogs/${post.slug}`} className="hover:text-primary">
                    {post.title}
                  </Link>
                </h2>
                <p className="mt-3 flex-1 text-sm text-muted-foreground">{post.excerpt}</p>
                <p className="mt-4 text-xs text-muted-foreground">
                  {formatBlogDate(post.published_at)} · {post.read_minutes} min read
                </p>
                <Link
                  to={`/blogs/${post.slug}`}
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary"
                >
                  Read article <ArrowRight size={16} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </Section>
      <CtaBand />
    </>
  );
}

export default BlogsPage;
