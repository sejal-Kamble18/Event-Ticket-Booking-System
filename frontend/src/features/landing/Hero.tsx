import { Button, ButtonAction } from "../../components/ui/Button";
import { Container } from "../../components/ui/Container";
import { useAuth } from "../../lib/auth-context";
import { ImageMosaic } from "./ImageMosaic";
import { hero } from "./landing.content";

export function Hero() {
  const { user } = useAuth();
  const create = user
    ? "/organizer/events/new"
    : "/login?redirect=%2Forganizer%2Fevents%2Fnew";

  return (
    <section className="landing-hero">
      <Container className="landing-hero-inner">
        <div className="landing-hero-copy">
          <p className="landing-eyebrow">{hero.eyebrow}</p>
          <h1>{hero.title}</h1>
          <p className="landing-hero-description">{hero.copy}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-10 gap-y-5 sm:mt-12">
            <Button
              to={create}
              className="landing-hero-action h-12 px-8 text-base"
            >
              {hero.primaryAction}
            </Button>
            <ButtonAction
              type="button"
              disabled
              title="Demo scheduling is not configured in this application."
              variant="ghost"
              className="h-12 cursor-not-allowed rounded-full border-white/30 px-8 text-base opacity-70"
            >
              {hero.secondaryAction}
            </ButtonAction>
          </div>
        </div>
        <ImageMosaic />
      </Container>
    </section>
  );
}
