import { useState } from "react";
import concertCrowd from "../assets/landing/concert-crowd.jpg";
import conferenceAudience from "../assets/landing/conference-audience.jpg";
import nightStage from "../assets/landing/night-stage.jpg";

const fallbackImages = [concertCrowd, conferenceAudience, nightStage] as const;

function fallbackFor(category: string): string {
  const index =
    Array.from(category).reduce(
      (total, character) => total + character.charCodeAt(0),
      0,
    ) % fallbackImages.length;
  return fallbackImages[index];
}

export function EventImage({
  src,
  alt,
  category,
  className = "",
}: {
  src?: string | null;
  alt: string;
  category: string;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const fallback = fallbackFor(category);
  const resolvedSrc = src && failedSrc !== src ? src : fallback;

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => {
        if (src && failedSrc !== src) {
          setFailedSrc(src);
        }
      }}
      className={`h-full w-full object-cover ${className}`}
      loading="lazy"
    />
  );
}
