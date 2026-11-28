import { Suspense } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, useRoutes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { clearDataCache } from "@/lib/data";
import { routes } from "@/routes";

// ---- Fake Supabase: a chainable, awaitable query builder over fixtures -----------------------
const fixtures: Record<string, Record<string, unknown>[]> = {
  site_settings: [],
  categories: [
    { id: "c1", code: "STP", name: "Sewage Treatment Plants", slug: "stp", description: "" },
    { id: "c2", code: "WTP", name: "Water Treatment Plants", slug: "wtp", description: "" },
  ],
  products: [
    {
      id: "p1",
      name: "BIODRUM MBBR STP",
      slug: "biodrum-mbbr-stp",
      short_description: "Compact modular STP",
      description: "Long text",
      main_image:
        "/__l5e/assets-v1/64bd1e1a-14f3-4d58-ae27-c3194958308c/biodrum-rooftop-install.jpg",
      category_id: "c1",
      technology_label: "BIODRUM MBBR",
      minimum_capacity: 1,
      maximum_capacity: 500,
      capacity_unit: "KLD",
      application: "Residential",
      installation_type: "Above/below ground",
      construction_material: "MS",
      seo_title: null,
      seo_description: null,
      categories: { code: "STP", name: "STP" },
    },
    {
      id: "p2",
      name: "Filtration Systems",
      slug: "filtration-systems",
      short_description: "Pressure filtration",
      description: "",
      main_image: null,
      category_id: "c2",
      technology_label: "Dual media",
      minimum_capacity: null,
      maximum_capacity: null,
      capacity_unit: null,
      application: "",
      categories: { code: "WTP", name: "WTP" },
    },
  ],
  product_variants: [
    {
      id: "v1",
      capacity_kld: 50,
      dimension_width: 4,
      dimension_length: 8,
      dimension_height: 4,
      dimension_unit: "ft",
      model_name: "BD-50",
      is_standard: true,
      availability_status: "available",
      notes: null,
    },
  ],
  product_media: [],
  technologies: [],
  projects: [],
  credentials: [],
  client_references: [],
  performance_claims: [],
  resources: [],
};

function builder(table: string) {
  let rows = fixtures[table] ?? [];
  const b: Record<string, unknown> = {
    select: () => b,
    order: () => b,
    limit: () => b,
    // Child tables are filtered by product_id/status in the real DB; here we only filter on columns the fixtures carry.
    eq: (col: string, val: unknown) => (
      (rows = rows.filter((r) => !(col in r) || r[col] === val)),
      b
    ),
    maybeSingle: () => Promise.resolve({ data: rows[0] ?? null, error: null }),
    then: (res: (v: unknown) => unknown, rej: (e: unknown) => unknown) =>
      Promise.resolve({ data: rows, error: null }).then(res, rej),
  };
  return b;
}

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: (t: string) => builder(t) },
}));

// ---- Harness ---------------------------------------------------------------------------------
function Routes() {
  return useRoutes(routes);
}
// React 19 requires awaiting render inside act() when components suspend (use() + lazy routes).
async function renderAt(path: string) {
  await act(async () => {
    render(
      <MemoryRouter initialEntries={[path]}>
        <Suspense fallback={<p>loading</p>}>
          <Routes />
        </Suspense>
      </MemoryRouter>,
    );
  });
}

beforeEach(() => {
  clearDataCache();
  vi.restoreAllMocks();
});

describe("pages (mocked Supabase)", () => {
  it("renders the home page with header, hero and footer", async () => {
    await renderAt("/");
    expect(
      await screen.findByRole("heading", { level: 1, name: /compact and advanced/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /request quotation/i }).length).toBeGreaterThan(0);
    expect(screen.getByText(/privacy policy/i)).toBeInTheDocument();
  });

  it("lists products and filters by ?category=", async () => {
    await renderAt("/products?category=WTP");
    expect(await screen.findByText("Filtration Systems")).toBeInTheDocument();
    expect(screen.queryByText("BIODRUM MBBR STP")).not.toBeInTheDocument();
  });

  it("shows a product detail page and repairs legacy image URLs", async () => {
    await renderAt("/products/biodrum-mbbr-stp");
    expect(
      await screen.findByRole("heading", { level: 1, name: "BIODRUM MBBR STP" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Capacities and dimensions")).toBeInTheDocument();
    const imgs = Array.from(document.querySelectorAll("img")).map((i) => i.getAttribute("src"));
    expect(imgs.some((s) => s?.includes("__l5e"))).toBe(false);
  });

  it("shows 'Product not found' for an unknown slug", async () => {
    await renderAt("/products/does-not-exist");
    expect(
      await screen.findByRole("heading", { level: 1, name: "Product not found" }),
    ).toBeInTheDocument();
  });

  it("renders the 404 page for unknown routes", async () => {
    await renderAt("/nope");
    expect(await screen.findByText("Page not found")).toBeInTheDocument();
  });
});

describe("enquiry form", () => {
  it("validates, posts to /api/enquiry and shows the reference", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ ok: true, reference: "PESPL-ENQ-10042" }), { status: 200 }),
      );
    vi.stubGlobal("fetch", fetchMock);

    await renderAt("/request-quotation");
    const submit = await screen.findByRole("button", { name: /send enquiry/i });

    fireEvent.click(submit); // empty -> validation errors, no request
    expect(await screen.findByText(/enter your name/i)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();

    const type = (label: RegExp, value: string) =>
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    type(/^name/i, "Asha Patil");
    type(/^email/i, "asha@example.com");
    type(/^phone/i, "+91 98765 43210");
    fireEvent.click(submit);

    await waitFor(() => expect(screen.getByText("PESPL-ENQ-10042")).toBeInTheDocument());
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/enquiry",
      expect.objectContaining({ method: "POST" }),
    );
    vi.unstubAllGlobals();
  });
});
