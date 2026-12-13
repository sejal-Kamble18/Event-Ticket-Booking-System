import { useState } from "react";
import { Link } from "react-router-dom";
import { Container } from "../../components/ui/Container";
import { SectionHeading } from "../../components/ui/SectionHeading";
import { categories } from "./landing.content";

const cardLayouts = [
  "col-span-2 row-span-1",
  "col-span-1 row-span-2",
  "col-span-1 row-span-2",
  "col-span-2 row-span-2",
  "col-span-2 row-span-1",
  "col-span-1 row-span-1",
  "col-span-1 row-span-2",
  "col-span-2 row-span-1",
  "col-span-2 row-span-1",
  "col-span-2 row-span-1",
  "col-span-1 row-span-1",
  "col-span-1 row-span-1",
] as const;

export function CategoryGrid() {
  const [expanded, setExpanded] = useState(false);
  const visibleCategories = expanded ? categories : categories.slice(0, 8);

  return (
    <section id="industries" className="bg-mist py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Explore by industry"
          title="Trusted by industries like yours"
          action={
            <Link
              className="text-sm font-bold text-navy underline decoration-accent underline-offset-8"
              to="/industries"
            >
              Browse all industries
            </Link>
          }
        />
        <div className="industry-grid mt-10">
          {visibleCategories.map((category, index) => (
            <Link
              aria-label={`Explore ${category.name} events`}
              key={category.name}
              to={`/events?category=${encodeURIComponent(category.query)}`}
              className={`category-image-card group ${cardLayouts[index]}`}
            >
              <img src={category.image} alt="" loading="lazy" />
              <span>
                {category.name} <em aria-hidden="true" className="not-italic">→</em>
              </span>
            </Link>
          ))}
        </div>
        <button
          type="button"
          className="industry-expand"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Show fewer industries" : "Explore all industries"}{" "}
          <span aria-hidden="true">{expanded ? "−" : "+"}</span>
        </button>
      </Container>
    </section>
  );
}
