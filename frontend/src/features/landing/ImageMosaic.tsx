import { m, useReducedMotion } from "framer-motion";
import { media } from "./landing.content";

const columns = [
  [
    {
      name: "Concert",
      image: media.concertCrowd,
      height: "h-60",
    },
    {
      name: "Charity",
      image: media.charityVolunteers,
      height: "h-52",
    },
  ],
  [
    {
      name: "Conference",
      image: media.conferenceAudience,
      height: "h-44",
    },
    {
      name: "Culture",
      image: media.cultureGallery,
      height: "h-44",
    },
    {
      name: "Sports",
      image: media.sportsRunners,
      height: "h-36",
    },
  ],
  [
    {
      name: "Communities",
      image: media.communityGathering,
      height: "h-56",
    },
    {
      name: "Live nights",
      image: media.nightStage,
      height: "h-60",
    },
  ],
] as const;

export function ImageMosaic() {
  const reducedMotion = useReducedMotion();

  return (
    <div
      className="hidden grid-cols-3 items-center gap-4 lg:grid"
      aria-label="A collage of real event photography"
    >
      {columns.map((column, colIdx) => (
        <div
          key={colIdx}
          className={`grid gap-4 ${colIdx === 1 ? "-mt-4" : colIdx === 2 ? "mt-6" : ""}`}
        >
          {column.map((tile, rowIdx) => (
            <m.figure
              key={tile.name}
              initial={{ opacity: 0, y: reducedMotion ? 0 : 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reducedMotion ? 0.15 : 0.45,
                delay: reducedMotion ? 0 : (colIdx * 2 + rowIdx) * 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`group relative overflow-hidden rounded-2xl shadow-refined ${tile.height}`}
            >
              <img
                src={tile.image}
                alt={tile.name}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/70 via-navy/10 to-transparent"
                aria-hidden="true"
              />
              <figcaption className="absolute bottom-3.5 left-4 z-10 text-xs font-bold tracking-wide text-white">
                {tile.name}
              </figcaption>
            </m.figure>
          ))}
        </div>
      ))}
    </div>
  );
}
