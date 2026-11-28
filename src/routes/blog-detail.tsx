import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PageHero, Section } from "@/components/site/SiteLayout";
import { useBlogPosts } from "@/lib/queries";
import { formatBlogDate, parseBlogBody } from "@/lib/blog-format";
import { track } from "@/lib/analytics";
import { useSeo } from "@/lib/seo";

function BlogMissing() {
  useSeo({ title: "Article unavailable", description: "This article could not be found.", noindex: true });
  return (
    <Section>
      <h1 className="text-3xl font-bold">Article not found</h1>
      <Link to="/blogs" className="mt-4 inline-block text-primary">
        Back to blogs
      </Link>
    </Section>
  );
}

function BlogPostView({ slug }: { slug: string }) {
  const posts = useBlogPosts();
  const post = posts.find((item) => item.slug === slug);
  useSeo(
    post
      ? { title: post.title, description: post.excerpt }
      : { title: "Article unavailable", description: "This article could not be found.", noindex: true },
  );
  useEffect(() => {
    if (post) track("blog_view", { slug: post.slug });
  }, [post]);
  if (!post) return <BlogMissing />;
  const blocks = parseBlogBody(post.body);
  const related = posts.filter((item) => item.slug !== post.slug).slice(0, 3);
  return (
    <>
      <PageHero
        eyebrow={post.category}
        title={post.title}
        intro={`${formatBlogDate(post.published_at)} · ${post.read_minutes} min read · ${post.author}`}
        {...(post.cover_image ? { image: post.cover_image } : {})}
      />
      <Section className="max-w-3xl">
        <article className="space-y-5 text-lg leading-8 text-foreground/85">
          {blocks.map((block, index) => {
            if (block.type === "h2") {
              return (
                <h2 key={index} className="pt-4 text-2xl font-bold text-foreground">
                  {block.text}
                </h2>
              );
            }
            if (block.type === "ul") {
              return (
                <ul key={index} className="list-disc space-y-2 pl-6">
                  {block.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              );
            }
            return <p key={index}>{block.text}</p>;
          })}
        </article>
        <div className="mt-12 flex flex-wrap items-center gap-4 border-t pt-8">
          <Link to="/blogs" className="inline-flex items-center gap-2 font-semibold text-primary">
            <ArrowLeft size={16} /> All articles
          </Link>
          <Link
            to="/request-quotation"
            className="ml-auto bg-accent px-5 py-3 font-semibold text-accent-foreground hover:bg-accent/90"
          >
            Request a quotation
          </Link>
        </div>
      </Section>
      {related.length > 0 && (
        <section className="bg-secondary">
          <Section>
            <h2 className="text-2xl font-bold">More from our blog</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-3">
              {related.map((item) => (
                <li key={item.slug} className="border bg-card p-5">
                  <Link to={`/blogs/${item.slug}`} className="font-semibold hover:text-primary">
                    {item.title}
                  </Link>
                  <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                    {item.read_minutes} min read <ArrowRight size={12} />
                  </p>
                </li>
              ))}
            </ul>
          </Section>
        </section>
      )}
    </>
  );
}

function BlogDetailPage() {
  const { slug = "" } = useParams();
  return <BlogPostView slug={slug} />;
}

export default BlogDetailPage;
