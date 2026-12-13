import { Link } from "react-router-dom";
import { Logo } from "../../components/brand/Logo";
import { Container } from "../../components/ui/Container";
import { brand } from "../../config/brand";
import { footerGroups } from "./landing.content";

export function Footer() {
  return (
    <footer className="bg-navy py-14 text-white">
      <Container>
        <div className="grid gap-10 sm:grid-cols-[1.5fr_repeat(3,1fr)]">
          <div>
            <Logo variant="full" theme="dark" size="md" link />
            <p className="mt-4 max-w-xs text-sm leading-6 text-white/65">
              {brand.tagline}
            </p>
          </div>
          {footerGroups.map((group) => (
            <div key={group.title}>
              <p className="text-xs font-bold uppercase tracking-widest text-accent">
                {group.title}
              </p>
              {group.links.map((link) => (
                <Link
                  key={link.label}
                  to={link.href}
                  className="mt-3 block text-sm text-white/70 hover:text-accent"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
        </div>
        <p className="mt-12 border-t border-white/10 pt-6 text-xs text-white/50">
          © {new Date().getFullYear()} {brand.name}. Built for real gatherings.
        </p>
      </Container>
    </footer>
  );
}
