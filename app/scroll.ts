import type Lenis from "lenis";

let portfolioLenis: Lenis | null = null;

export function setPortfolioLenis(instance: Lenis | null) {
  portfolioLenis = instance;
}

export function getPortfolioLenis() {
  return portfolioLenis;
}
