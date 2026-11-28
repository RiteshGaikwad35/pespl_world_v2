import { supabase } from "@/integrations/supabase/client";
import type { SupabaseClient } from "@supabase/supabase-js";
import { fixAssets } from "@/lib/assets";
import { company as contact, products as bundledProducts } from "@/content/site";
import { bundledBlogPosts, type BlogPost } from "@/content/blogs";

// Public reads use the publishable key; Row Level Security only exposes published rows.
// The generated database types only describe participants, while this site still reads its
// separately managed catalogue tables. Keep that compatibility cast local to public reads.
const publicDataClient = supabase as unknown as SupabaseClient<any>;

const DATA_TIMEOUT_MS = 650;

async function within<T>(request: PromiseLike<T>, timeoutMs = DATA_TIMEOUT_MS): Promise<T | null> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const query = request as PromiseLike<T> & { abortSignal?: (signal: AbortSignal) => PromiseLike<T> };
    const pending =
      typeof query.abortSignal === "function" ? query.abortSignal(controller.signal) : request;
    return await Promise.race([
      Promise.resolve(pending),
      new Promise<null>((resolve) => {
        timer = setTimeout(() => {
          controller.abort();
          resolve(null);
        }, timeoutMs);
      }),
    ]);
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

const localCategories = [
  { id: "stp", code: "STP", name: "Sewage Treatment Plants", slug: "stp", description: "" },
  { id: "etp", code: "ETP", name: "Effluent Treatment Plants", slug: "etp", description: "" },
  { id: "wtp", code: "WTP", name: "Water Treatment Plants", slug: "wtp", description: "" },
];

function localProductsFor(categories: { id: string; code: string }[]) {
  return bundledProducts.map((product) => ({
    id: product.slug,
    name: product.name,
    slug: product.slug,
    short_description: product.summary,
    main_image: product.image ?? null,
    category_id:
      categories.find((category) => category.code === product.category)?.id ??
      product.category.toLowerCase(),
    technology_label: product.technology,
    minimum_capacity: null,
    maximum_capacity: null,
    capacity_unit: null,
    application: "",
  }));
}

export type SiteSettings = {
  company: {
    brand: string;
    legal_name: string;
    website: string;
    phones: string[];
    emails: string[];
    address: string;
    whatsapp: string;
  };
  social: { facebook: string; linkedin: string; youtube_id: string };
  homepage: {
    hero_eyebrow: string;
    hero_title: string;
    hero_subtitle: string;
    cta_title: string;
    cta_text: string;
  };
  analytics: { ga4_id: string; gtm_id: string; search_console_verification: string };
};

const defaults: SiteSettings = {
  company: {
    brand: contact.brand,
    legal_name: contact.legalName,
    website: "https://pesplworld.com",
    phones: contact.phones,
    emails: contact.emails,
    address: contact.address,
    whatsapp: `91${contact.phones[0] ?? ""}`,
  },
  social: { facebook: contact.facebook, linkedin: contact.linkedin, youtube_id: contact.youtubeId },
  homepage: { hero_eyebrow: "", hero_title: "", hero_subtitle: "", cta_title: "", cta_text: "" },
  analytics: { ga4_id: "", gtm_id: "", search_console_verification: "" },
};

export async function getSiteSettings(): Promise<SiteSettings> {
  const result = await within(publicDataClient.from("site_settings").select("key, value"), 350);
  // Settings are non-critical: fall back to the bundled defaults if the table can't be read.
  if (!result || result.error) {
    if (result?.error) console.warn("site_settings unavailable, using defaults:", result.error.message);
    return defaults;
  }
  const rows: Record<string, unknown> = {};
  (result.data ?? []).forEach((r: { key: string; value: unknown }) => (rows[r.key] = r.value));
  const merge = <K extends keyof SiteSettings>(k: K): SiteSettings[K] => ({
    ...defaults[k],
    ...((rows[k] as Partial<SiteSettings[K]> | undefined) ?? {}),
  });
  return {
    company: merge("company"),
    social: merge("social"),
    homepage: merge("homepage"),
    analytics: merge("analytics"),
  };
}

export async function getHomeData() {
  const sb = publicDataClient;
  const [cats, prods] = await Promise.all([
    within(sb.from("categories").select("id, code, name, slug, description").order("display_order")),
    within(
      sb
        .from("products")
        .select("id, name, slug, short_description, main_image, category_id, technology_label")
        .order("display_order"),
    ),
  ]);
  const categories = cats && !cats.error && cats.data?.length ? cats.data : localCategories;
  const products = prods && !prods.error && prods.data?.length ? prods.data : localProductsFor(categories);
  return fixAssets({
    categories,
    products,
    technologies: [],
    projects: [],
    credentials: [],
    clients: [],
    gallery: [],
  });
}

export async function listProducts() {
  const [cats, prods] = await Promise.all([
    within(publicDataClient.from("categories").select("id, code, name").order("display_order")),
    within(
      publicDataClient
        .from("products")
        .select(
          "id, name, slug, short_description, main_image, category_id, technology_label, minimum_capacity, maximum_capacity, capacity_unit, application",
        )
        .order("display_order"),
    ),
  ]);
  const categories = cats && !cats.error && cats.data?.length ? cats.data : localCategories;
  const products = prods && !prods.error && prods.data?.length ? prods.data : localProductsFor(categories);
  return fixAssets({
    categories,
    products,
  });
}

export async function getProduct(slug: string) {
  const sb = publicDataClient;
  const result = await within(
    sb.from("products").select("*, categories(code, name)").eq("slug", slug).maybeSingle(),
  );
  const product = result && !result.error ? result.data : null;
  if (!product) {
    const bundled = bundledProducts.find((item) => item.slug === slug);
    if (!bundled) return null;
    return fixAssets({
      product: {
        id: bundled.slug,
        name: bundled.name,
        slug: bundled.slug,
        description: bundled.summary,
        short_description: bundled.summary,
        main_image: bundled.image ?? null,
        technology_label: bundled.technology,
        minimum_capacity: null,
        maximum_capacity: null,
        capacity_unit: null,
        installation_type: null,
        construction_material: null,
        application: "",
        seo_title: null,
        seo_description: null,
        categories: { code: bundled.category, name: bundled.category },
      },
      variants: [],
      media: [],
      claims: [],
      resources: [],
      credentials: [],
      projects: [],
    });
  }
  if (!product) return null;
  const [variants, media, claims, resources, credentials, projects] = await Promise.all([
    within(
      sb
        .from("product_variants")
        .select(
          "id, capacity_kld, dimension_width, dimension_length, dimension_height, dimension_unit, model_name, is_standard, availability_status, notes",
        )
        .eq("product_id", product.id)
        .order("display_order"),
    ),
    within(
      sb
        .from("product_media")
        .select("id, url, alt, caption")
        .eq("product_id", product.id)
        .order("display_order"),
    ),
    within(
      sb
        .from("performance_claims")
        .select("id, claim_text, comparison_basis, conditions, source_document")
        .eq("product_id", product.id)
        .eq("verification_status", "verified")
        .order("display_order"),
    ),
    within(
      sb.from("resources").select("id, title, description, file_url, resource_type").order("display_order"),
    ),
    within(
      sb
        .from("credentials")
        .select(
          "id, name, issuing_authority, certificate_number, issue_date, expiry_date, document_url",
        )
        .order("display_order"),
    ),
    within(
      sb
        .from("projects")
        .select("slug, title, location, capacity_kld, summary, cover_image")
        .order("display_order"),
    ),
  ]);
  return fixAssets({
    product,
    variants: variants?.data ?? [],
    media: media?.data ?? [],
    claims: claims?.data ?? [],
    resources: resources?.data ?? [],
    credentials: credentials?.data ?? [],
    projects: projects?.data ?? [],
  });
}

export type PublishedTable =
  | "technologies"
  | "projects"
  | "resources"
  | "team_profiles"
  | "company_milestones"
  | "credentials";

export async function listPublished(table: PublishedTable) {
  const result = await within(publicDataClient.from(table).select("*").order("display_order"));
  return fixAssets(
    (result && !result.error ? (result.data ?? []) : []) as {
      [k: string]: string | number | boolean | null;
    }[],
  );
}

export async function getBlogPosts(): Promise<BlogPost[]> {
  const result = await within(
    publicDataClient
      .from("blog_posts")
      .select("slug, title, excerpt, category, author, published_at, read_minutes, cover_image, body")
      .eq("publication_status", "published")
      .order("published_at", { ascending: false }),
  );
  const remote = result && !result.error && result.data?.length ? (fixAssets(result.data) as BlogPost[]) : [];
  const bySlug = new Map<string, BlogPost>();
  for (const post of bundledBlogPosts) bySlug.set(post.slug, post);
  for (const post of remote) bySlug.set(post.slug, post);
  return [...bySlug.values()].sort((a, b) => b.published_at.localeCompare(a.published_at));
}
