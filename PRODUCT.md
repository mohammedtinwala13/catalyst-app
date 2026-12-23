# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Category

Founder-centric social networking platform.

## Positioning

"A social network for people who build."

Primary tagline: "Don't just network. Build something together."

## Users (Current Focus)

- Aspiring entrepreneurs and existing startup founders.
- Builders searching for co-founders (developers, business/strategy, product/design, marketing/growth).
- Individuals with startup ideas who want to discuss real problems and build teams.

Student talent discovery/internships and investor discovery/introductions are planned future roadmap stages only and are NOT current user categories.

## Product Purpose

Catalyst connects aspiring and existing founders through co-founder discovery and matching, problem statements and discussions, founder networking, and knowledge exchange. Its central purpose is to turn meaningful connections into startup collaborations.

## Visual Direction

Crimson Ivory Editorial — established palette from `css/variables.css` (`#f2ece1` / `#eee8dd` ivory paper, `#faf7f2` surface, `#231c1f` ink, `#7f1d2d` crimson, `#a98344` / `#d5b77c` champagne) with editorial serif display typography and self-hosted Hanken Grotesk body type.

## Brand Commitments

Preserve the supplied Catalyst mark (`assets/icons/catalyst-mark.svg`) and wordmark (`assets/brand/catalyst-wordmark.svg`) geometry and proportions.

## Backend Architecture

- Frontend: Static multi-page HTML/CSS/JS built into `dist/` via `scripts/build.mjs`.
- Backend API: Cloudflare Worker (`worker/index.js`) with Wrangler (`wrangler.jsonc`).
- Database: Cloudflare D1 (`catalyst-waitlist`, migration `migrations/0001_create_waitlist.sql`).
- Bot Protection: Cloudflare Turnstile (verified server-side).
- Protected Admin Dashboard: `/admin/waitlist` with PBKDF2-SHA-256 + HMAC-SHA-256 HttpOnly cookie authentication.
