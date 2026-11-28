import { describe, expect, it } from "vitest";
import { answerLocal } from "@/lib/bot-knowledge";
import { bundledBlogPosts } from "@/content/blogs";
import { formatBlogDate, parseBlogBody } from "@/lib/blog-format";
import { analyticsScripts } from "@/lib/analytics";

describe("local assistant", () => {
  it("sizes a plant from users and picks the nearest module", () => {
    const reply = answerLocal("We have 200 users, which plant do we need?");
    expect(reply.text).toContain("24.3 KLD");
    expect(reply.text).toContain("PESPLBIO-25");
  });

  it("maps a KLD figure to a model name", () => {
    expect(answerLocal("I need 50 KLD").text).toContain("PESPLBIO-50");
  });

  it("marks capacities beyond 500 KLD as custom engineered", () => {
    expect(answerLocal("need 2000 KLD plant").text).toContain("custom-engineered");
  });

  it("does not invent prices", () => {
    const reply = answerLocal("what is the price?");
    expect(reply.text).toContain("proposal");
    expect(reply.links?.some((l) => l.to === "/request-quotation")).toBe(true);
  });

  it("returns contact details with the map link", () => {
    const reply = answerLocal("what is your address");
    expect(reply.text).toContain("Bopgaon");
    expect(reply.links?.some((l) => l.to === "https://maps.app.goo.gl/B2zNQo6z1APodvQg6")).toBe(true);
  });

  it("falls back politely", () => {
    expect(answerLocal("zxqv").links?.length).toBeGreaterThan(0);
  });
});

describe("blogs", () => {
  it("has unique slugs and non-empty bodies", () => {
    const slugs = bundledBlogPosts.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const post of bundledBlogPosts) expect(parseBlogBody(post.body).length).toBeGreaterThan(2);
  });

  it("parses headings, paragraphs and lists", () => {
    const blocks = parseBlogBody("Intro line\n\n## Heading\n- a\n- b\n\nClosing");
    expect(blocks).toEqual([
      { type: "p", text: "Intro line" },
      { type: "h2", text: "Heading" },
      { type: "ul", items: ["a", "b"] },
      { type: "p", text: "Closing" },
    ]);
  });

  it("formats dates", () => {
    expect(formatBlogDate("2026-11-20")).toContain("2026");
  });
});

describe("analytics", () => {
  it("disables automatic page views so route changes are tracked manually", () => {
    const scripts = analyticsScripts("G-ABC123", "");
    expect(scripts.some((s) => s.children?.includes("send_page_view:false"))).toBe(true);
  });

  it("ignores malformed ids", () => {
    expect(analyticsScripts("bad", "bad")).toEqual([]);
  });
});
