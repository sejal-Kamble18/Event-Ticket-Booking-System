import { m, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { brand } from "../../config/brand";

type LogoProps = {
  variant: "icon" | "full";
  theme: "dark" | "light";
  size: "sm" | "md" | "lg";
  link?: boolean;
};

const sizes = {
  sm: { icon: "h-6 w-9", text: "text-base", gap: "gap-2" },
  md: { icon: "h-8 w-12", text: "text-lg", gap: "gap-2.5" },
  lg: { icon: "h-10 w-[3.75rem]", text: "text-xl", gap: "gap-3" },
} as const;

function TicketIcon({
  decorative,
  reducedMotion,
  className,
}: {
  decorative: boolean;
  reducedMotion: boolean;
  className: string;
}) {
  return (
    <m.svg
      viewBox="0 0 48 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : brand.name}
      whileHover={reducedMotion ? undefined : { rotate: 4 }}
      transition={{ type: "spring", stiffness: 280, damping: 18 }}
    >
      <path
        className="fill-gold"
        d="M8 2.5h32A5.5 5.5 0 0 1 45.5 8v2.2a5.8 5.8 0 0 0 0 11.6V24a5.5 5.5 0 0 1-5.5 5.5H8A5.5 5.5 0 0 1 2.5 24v-2.2a5.8 5.8 0 0 0 0-11.6V8A5.5 5.5 0 0 1 8 2.5Z"
      />
      <path
        className="stroke-gold-dark"
        d="M9 5.5h30a3.5 3.5 0 0 1 3.5 3.5v1.8a7.8 7.8 0 0 0 0 14.4V24a3.5 3.5 0 0 1-3.5 3.5H9A3.5 3.5 0 0 1 5.5 24v-0.8a7.8 7.8 0 0 0 0-14.4V9A3.5 3.5 0 0 1 9 5.5Z"
        strokeWidth="1.25"
      />
      <g className="fill-navy">
        <path d="m14 8 .75 1.52 1.68.25-1.22 1.19.29 1.68L14 11.85l-1.5.79.29-1.68-1.22-1.19 1.68-.25L14 8Z" />
        <path d="m24 8 .75 1.52 1.68.25-1.22 1.19.29 1.68-1.5-.79-1.5.79.29-1.68-1.22-1.19 1.68-.25L24 8Z" />
        <path d="m34 8 .75 1.52 1.68.25-1.22 1.19.29 1.68-1.5-.79-1.5.79.29-1.68-1.22-1.19 1.68-.25L34 8Z" />
        <path d="m14 19 .75 1.52 1.68.25-1.22 1.19.29 1.68-1.5-.79-1.5.79.29-1.68-1.22-1.19 1.68-.25L14 19Z" />
        <path d="m24 19 .75 1.52 1.68.25-1.22 1.19.29 1.68-1.5-.79-1.5.79.29-1.68-1.22-1.19 1.68-.25L24 19Z" />
        <path d="m34 19 .75 1.52 1.68.25-1.22 1.19.29 1.68-1.5-.79-1.5.79.29-1.68-1.22-1.19 1.68-.25L34 19Z" />
      </g>
      <path
        className="stroke-navy"
        d="M19.5 16h9"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </m.svg>
  );
}

export function Logo({
  variant,
  theme,
  size,
  link = false,
}: LogoProps) {
  const reducedMotion = useReducedMotion();
  const sizing = sizes[size];
  const decorative = variant === "full";
  const className = [
    "inline-flex shrink-0 items-center font-display focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-dark",
    theme === "dark" ? "text-white" : "text-navy",
    variant === "full" ? sizing.gap : "",
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      <TicketIcon
        decorative={decorative}
        reducedMotion={Boolean(reducedMotion)}
        className={`${sizing.icon} shrink-0`}
      />
      {variant === "full" && (
        <span
          className={`${sizing.text} whitespace-nowrap font-extrabold tracking-[-0.045em]`}
        >
          {brand.name}
        </span>
      )}
    </>
  );

  return link ? (
    <Link to="/" className={className} aria-label={`${brand.name} home`}>
      {content}
    </Link>
  ) : (
    <span className={className}>{content}</span>
  );
}
