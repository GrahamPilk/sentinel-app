# 0001. The app copies Talos's stack and layout

Date: 2026-12-12. Status: accepted.

## Context

`sentinel-stack` says pnpm workspaces and a shared tokens package from `sentinel-core`. Talos, the one Sentinel iOS app already built and tested on Graham's Windows PC, uses npm workspaces, Expo SDK 58, Expo Router, React Query and EAS builds, and `sentinel-core` has no tokens package yet.

## Decision

- npm workspaces, the same Expo SDK and package versions as Talos, and its `npm run phone` flow (lockfile reset, `npm ci`, Expo Go over a tunnel). Graham already knows the routine, and Talos has the lockfile traps worked out.
- Brand tokens live in `apps/mobile/src/design-system/tokens`, copied from the `sentinel-brand` table. A test fails on raw hex outside `tokens/colors.ts`.
- Fonts: Inter and JetBrains Mono, what Sentinel Code ships (the brand's open font question).

## Consequences

When `sentinel-core` publishes a tokens package, swap `tokens/colors.ts` for it. Moving every Sentinel repo to pnpm is a separate decision for all of them at once.
