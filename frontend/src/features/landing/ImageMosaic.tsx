import concertCrowd from "../../assets/landing/concert-crowd.jpg";
import conferenceAudience from "../../assets/landing/conference-audience.jpg";
import nightStage from "../../assets/landing/night-stage.jpg";

const tiles = [
  { name: "Concert", image: concertCrowd, className: "landing-tile-0" },
  {
    name: "Conference",
    image: conferenceAudience,
    className: "landing-tile-1",
  },
  { name: "Live nights", image: nightStage, className: "landing-tile-2" },
  {
    name: "Community",
    image:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=85",
    className: "landing-tile-3",
  },
] as const;

export function ImageMosaic() {
  return (
    <div
      className="landing-mosaic"
      aria-label="A collage of real event photography"
    >
      {tiles.map((tile) => (
        <figure key={tile.name} className={`landing-tile ${tile.className}`}>
          <img src={tile.image} alt="" className="h-full w-full object-cover" />
          <figcaption>{tile.name}</figcaption>
        </figure>
      ))}
    </div>
  );
}
