import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { brand } from "../../config/brand";
import { Logo } from "./Logo";

describe("Logo", () => {
  it("uses the configured brand name in the full variant", () => {
    render(
      <MemoryRouter>
        <Logo variant="full" theme="dark" size="md" />
      </MemoryRouter>,
    );

    expect(screen.getByText(brand.name)).toBeVisible();
  });

  it("exposes the icon name and hides the decorative full-variant icon", () => {
    const { rerender, container } = render(
      <MemoryRouter>
        <Logo variant="icon" theme="light" size="sm" />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("img", { name: brand.name }),
    ).toBeInTheDocument();

    rerender(
      <MemoryRouter>
        <Logo variant="full" theme="light" size="sm" />
      </MemoryRouter>,
    );

    expect(container.querySelector("svg")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("links to the home route when link is enabled", () => {
    render(
      <MemoryRouter>
        <Logo variant="full" theme="dark" size="md" link />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("link", { name: `${brand.name} home` }),
    ).toHaveAttribute("href", "/");
  });
});
