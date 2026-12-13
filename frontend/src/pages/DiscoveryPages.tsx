import { useCallback, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { EventArea } from "../features/discovery/EventArea";
import { ExternalEventArea } from "../features/discovery/ExternalEventArea";
import { SearchForm } from "../features/discovery/SearchForm";
import { categories as industries } from "../features/landing/landing.content";
import type { EventSearchParams } from "../lib/events";

const categories = [
  ["Charity", "Fundraisers, benefit concerts and community causes."],
  ["Education", "Workshops, school events and learning communities."],
  ["Healthcare", "Health education, wellness and community care."],
  ["Culture", "Museums, theatre, heritage and cultural gatherings."],
  ["Entertainment", "Live shows, festivals and special experiences."],
  ["Business", "Networking, launches and professional meetups."],
  ["Communities", "Neighbourhood events and shared-interest groups."],
  ["Conference", "Conferences, talks and professional gatherings."],
  ["Sports", "Fixtures, tournaments and community sports."],
  ["Music", "Amplified nights, intimate sets and everything in between."],
  ["Comedy", "Standup rooms, improv nights and sharp storytelling."],
  ["Arts", "Exhibitions, theatre and cultural gatherings."],
  ["Technology", "Technology meetups, demos and builder communities."],
  ["Food", "Food tastings, markets and dining experiences."],
];

const dateOptions = [
  { id: "any", label: "Any Date" },
  { id: "7d", label: "Next 7 Days" },
  { id: "30d", label: "Next 30 Days" },
] as const;

const priceOptions = [
  { id: "any", label: "Any Price" },
  { id: "0-1000", label: "₹0 - ₹1,000", min: 0, max: 1000 },
  { id: "1000-2000", label: "₹1,000 - ₹2,000", min: 1000, max: 2000 },
  { id: "2000+", label: "₹2,000+", min: 2000, max: undefined },
] as const;

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { categoryId, industryId } = useParams();
  const [total, setTotal] = useState<number | null>(null);

  const q = searchParams.get("q") ?? "";
  const selectedCategory =
    searchParams.get("category") ?? categoryId ?? industryId ?? "";
  const selectedCity = searchParams.get("city") ?? "";
  const dateRange = (searchParams.get("date") ?? "any") as "any" | "7d" | "30d";
  const priceRange = searchParams.get("price") ?? "any";
  const sort = (searchParams.get("sort") ?? "soonest") as NonNullable<
    EventSearchParams["sort"]
  >;
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
  const limit = 12;

  const updateParam = useCallback(
    (updates: Record<string, string | undefined>) => {
      const next = new URLSearchParams(searchParams);
      for (const [key, value] of Object.entries(updates)) {
        if (!value) next.delete(key);
        else next.set(key, value);
      }
      if (!("page" in updates)) {
        next.delete("page");
      }
      setSearchParams(next);
    },
    [searchParams, setSearchParams],
  );

  const queryParams = useMemo<EventSearchParams>(() => {
    const now = new Date();
    let to: string | undefined;
    if (dateRange === "7d") {
      to = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
    } else if (dateRange === "30d") {
      to = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();
    }
    const priceChoice = priceOptions.find((option) => option.id === priceRange);

    return {
      q: q || undefined,
      category: selectedCategory || undefined,
      city: selectedCity || undefined,
      from: dateRange !== "any" ? now.toISOString() : undefined,
      to,
      minPriceInr:
        priceChoice && "min" in priceChoice ? priceChoice.min : undefined,
      maxPriceInr:
        priceChoice && "max" in priceChoice ? priceChoice.max : undefined,
      sort,
      page,
      limit,
    };
  }, [q, selectedCategory, selectedCity, dateRange, priceRange, sort, page]);

  const totalPages = total ? Math.max(1, Math.ceil(total / limit)) : 1;

  return (
    <section className="shell py-10 sm:py-14">
      <div className="mb-8">
        <p className="eyebrow">Discover</p>
        <h1 className="page-title">Explore real events.</h1>
        <div className="mt-4">
          <SearchForm
            key={q}
            initialQuery={q}
            onSearch={(nextQuery) => updateParam({ q: nextQuery || undefined })}
          />
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[260px_1fr] lg:items-start">
        <aside
          className="rounded-2xl border border-ink/10 bg-white p-5 shadow-sm"
          aria-label="Event filters"
        >
          <div className="flex items-center justify-between border-b border-ink/10 pb-3">
            <h2 className="font-display text-lg font-bold">Filters</h2>
            <button
              type="button"
              onClick={() => setSearchParams(new URLSearchParams())}
              className="text-xs font-semibold text-navy hover:underline"
            >
              Reset
            </button>
          </div>

          <fieldset className="mt-5">
            <legend className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Category
            </legend>
            <div className="mt-3 grid gap-2">
              <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink">
                <input
                  type="radio"
                  name="category"
                  checked={selectedCategory === ""}
                  onChange={() => updateParam({ category: undefined })}
                  className="accent-gold"
                />
                <span>All Categories</span>
              </label>
              {categories.map(([cat]) => (
                <label
                  key={cat}
                  className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink"
                >
                  <input
                    type="radio"
                    name="category"
                    checked={
                      selectedCategory.toLowerCase() === cat.toLowerCase()
                    }
                    onChange={() => updateParam({ category: cat })}
                    className="accent-gold"
                  />
                  <span>{cat}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-6 border-t border-ink/10 pt-5">
            <legend className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Date
            </legend>
            <div className="mt-3 grid gap-2">
              {dateOptions.map((option) => (
                <label
                  key={option.id}
                  className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink"
                >
                  <input
                    type="radio"
                    name="dateRange"
                    checked={dateRange === option.id}
                    onChange={() =>
                      updateParam({
                        date: option.id === "any" ? undefined : option.id,
                      })
                    }
                    className="accent-gold"
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-6 border-t border-ink/10 pt-5">
            <legend className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Price Range
            </legend>
            <div className="mt-3 grid gap-2">
              {priceOptions.map((option) => (
                <label
                  key={option.id}
                  className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink"
                >
                  <input
                    type="radio"
                    name="priceRange"
                    checked={priceRange === option.id}
                    onChange={() =>
                      updateParam({
                        price: option.id === "any" ? undefined : option.id,
                      })
                    }
                    className="accent-gold"
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-6 border-t border-ink/10 pt-5">
            <label className="grid gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              City
              <input
                type="text"
                value={selectedCity}
                onChange={(e) =>
                  updateParam({ city: e.target.value || undefined })
                }
                placeholder="e.g. New Delhi, Mumbai"
                className="rounded-xl border border-ink/15 bg-paper px-3 py-2 text-sm font-normal text-ink outline-none focus:border-accent"
              />
            </label>
          </div>
        </aside>

        <div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-xl font-bold text-ink">
              Search Results
              {total !== null
                ? ` (${total} ${total === 1 ? "event" : "events"})`
                : ""}
            </h2>
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-600">
              <span>Sort by:</span>
              <select
                value={sort}
                onChange={(e) =>
                  updateParam({
                    sort:
                      e.target.value === "soonest" ? undefined : e.target.value,
                  })
                }
                className="rounded-xl border border-ink/15 bg-white px-3 py-2 text-sm font-semibold text-ink outline-none focus:border-accent"
              >
                <option value="soonest">Soonest</option>
                <option value="popular">Popularity</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </label>
          </div>

          <EventArea params={queryParams} onMetaChange={setTotal} />
          <div className="mt-12">
            <ExternalEventArea
              key={`${q}|${selectedCategory}|${selectedCity}`}
              q={q}
              category={selectedCategory}
              city={selectedCity}
            />
          </div>

          {total !== null && totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => updateParam({ page: String(page - 1) })}
                className="button-secondary disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-sm font-semibold text-slate-600">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => updateParam({ page: String(page + 1) })}
                className="button-secondary disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function CategoriesPage({ industry = false }: { industry?: boolean }) {
  return (
    <section className="shell page-space">
      <p className="eyebrow">Browse by {industry ? "industry" : "interest"}</p>
      <h1 className="page-title">
        {industry ? "Industries, gathered." : "Categories, considered."}
      </h1>
      {industry ? <IndustryDirectory /> : <CategoryGrid items={categories} />}
    </section>
  );
}

function IndustryDirectory() {
  return (
    <div className="industry-grid mt-10">
      {industries.map((industry, index) => (
        <Link
          aria-label={`Explore ${industry.name} events`}
          className={`category-image-card group ${industryCardLayouts[index % industryCardLayouts.length]}`}
          key={industry.name}
          to={`/events?category=${encodeURIComponent(industry.query)}`}
        >
          <img src={industry.image} alt="" loading="lazy" />
          <span>
            {industry.name}{" "}
            <em aria-hidden="true" className="not-italic">
              →
            </em>
          </span>
        </Link>
      ))}
    </div>
  );
}

const industryCardLayouts = [
  "col-span-2 row-span-2",
  "col-span-1 row-span-2",
  "col-span-1 row-span-2",
  "col-span-2 row-span-1",
  "col-span-2 row-span-1",
  "col-span-1 row-span-1",
  "col-span-1 row-span-2",
  "col-span-2 row-span-1",
  "col-span-2 row-span-1",
  "col-span-2 row-span-1",
  "col-span-1 row-span-1",
  "col-span-1 row-span-1",
] as const;

function CategoryGrid({ items }: { items: string[][] }) {
  return (
    <div className="category-grid mt-10">
      {items.map(([title, body], index) => (
        <Link
          className="category-card"
          to={`/events?category=${encodeURIComponent(title)}`}
          key={title}
        >
          <span>0{index + 1}</span>
          <h3>{title}</h3>
          <p>{body}</p>
          <b>Explore →</b>
        </Link>
      ))}
    </div>
  );
}
