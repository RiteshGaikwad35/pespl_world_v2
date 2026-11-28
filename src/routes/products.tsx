import { Link, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { useMemo, useState } from "react";
import { CtaBand, PageHero, Section } from "@/components/site/SiteLayout";
import { useProducts } from "@/lib/queries";
import { track } from "@/lib/analytics";
import { useSeo } from "@/lib/seo";

const search = z.object({ category: z.enum(["STP", "ETP", "WTP"]).optional() });
const PAGE = 9;

type CategoryCode = z.infer<typeof search>["category"];

function Products() {
  useSeo({
    title: "Products — STP, ETP & WTP",
    description:
      "Browse PESPL sewage, effluent and water treatment products: BIODRUM MBBR STP, ETP, filtration, clarification, UF and RO systems.",
  });
  const [params, setParams] = useSearchParams();
  const category: CategoryCode = search.safeParse({ category: params.get("category") ?? undefined })
    .data?.category;
  const { categories, products } = useProducts();
  const [q, setQ] = useState("");
  const [cap, setCap] = useState("");
  const [sort, setSort] = useState("featured");
  const [page, setPage] = useState(1);
  const catById = Object.fromEntries(categories.map((c) => [c.id, c.code]));

  const list = useMemo(() => {
    const need = cap ? Number(cap) : null;
    const r = products.filter((p) => {
      if (category && catById[p.category_id ?? ""] !== category) return false;
      if (
        q &&
        !`${p.name} ${p.short_description} ${p.technology_label} ${p.application}`
          .toLowerCase()
          .includes(q.toLowerCase())
      )
        return false;
      if (
        need != null &&
        p.maximum_capacity != null &&
        (need < Number(p.minimum_capacity ?? 0) || need > Number(p.maximum_capacity))
      )
        return false;
      return true;
    });
    if (sort === "name") r.sort((a, b) => a.name.localeCompare(b.name));
    return r;
  }, [products, category, q, cap, sort, catById]);
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const shown = list.slice((page - 1) * PAGE, page * PAGE);

  return (
    <>
      <PageHero eyebrow="Products" title="Treatment systems for sewage, effluent and water" />
      <Section>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {[undefined, ...categories.map((c) => c.code)].map((t) => (
              <button
                key={t ?? "all"}
                onClick={() => {
                  setPage(1);
                  setParams(t ? { category: t } : {});
                }}
                className={`border px-4 py-2 text-sm font-semibold ${category === t ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary"}`}
              >
                {t ?? "All"}
              </button>
            ))}
          </div>
          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search products"
              className="flex-1 border border-input px-3 py-2 text-sm sm:w-56"
            />
            <input
              value={cap}
              onChange={(e) => {
                setCap(e.target.value);
                setPage(1);
              }}
              type="number"
              min={0}
              placeholder="Capacity KLD"
              className="w-32 border border-input px-3 py-2 text-sm"
            />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="border border-input px-3 py-2 text-sm"
            >
              <option value="featured">Featured</option>
              <option value="name">Name A–Z</option>
            </select>
          </div>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((p) => (
            <Link
              key={p.id}
              to={`/products/${p.slug}`}
              onClick={() => track("select_item", { item: p.slug })}
              className="group flex flex-col border bg-card hover:border-primary"
            >
              <div className="aspect-[4/3] overflow-hidden bg-secondary">
                {p.main_image ? (
                  <img
                    src={p.main_image}
                    alt={p.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center font-display text-5xl font-extrabold text-primary/20">
                    {catById[p.category_id ?? ""]}
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                  {catById[p.category_id ?? ""]} · {p.technology_label}
                </p>
                <h3 className="mt-2 text-xl font-bold">{p.name}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{p.short_description}</p>
                {p.maximum_capacity && (
                  <p className="mt-3 text-sm font-medium">
                    Standard modules {p.minimum_capacity}–{p.maximum_capacity} {p.capacity_unit}
                  </p>
                )}
                <span className="mt-auto pt-4 text-sm font-semibold text-primary">
                  View details →
                </span>
              </div>
            </Link>
          ))}
          {list.length === 0 && (
            <p className="text-muted-foreground">No products match your filters.</p>
          )}
        </div>
        {pages > 1 && (
          <div className="mt-8 flex gap-2">
            {Array.from({ length: pages }, (_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={`h-9 w-9 border text-sm ${page === i + 1 ? "bg-primary text-primary-foreground" : ""}`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </Section>
      <CtaBand />
    </>
  );
}

export default Products;
