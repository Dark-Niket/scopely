---
name: "Scopely Precision SaaS"
description: "A clean, structured, high-clarity design system for Scopely's AI-assisted project scope clarification workspace."
---

## Overview

Scopely embodies **Corporate / Modern Minimalism** inspired by Linear, Notion, and Stripe. The interface is calm, structured, and intentionally restrained—prioritising scannability, generous whitespace, and clear visual hierarchy over decorative flair. Because Scopely is an AI-assisted decision-support tool that never silently converts assumptions into facts, its visual language relies on crisp semantic status cues (green for confirmed requirements, amber for unclear statements, neutral/warning for missing information) and high-contrast typography so freelancers and teams can review, edit, and verify project scopes with confidence.

## Colors

The palette pairs a crisp Sky Blue brand identity (`#0284C7`) with authoritative Dark Navy (`#1E293B`) headings and navigation, resting on a cool Slate background (`#F8FAFC`) and pure white (`#FFFFFF`) elevated cards.

- **Brand & Primary Actions:** `brand-blue` (`#0284C7`) anchors brand marks, active indicators, and focus rings. `primary` (`#006398`) provides WCAG AA-compliant contrast for filled primary buttons with white `on-primary` (`#FFFFFF`) text.
- **Navigation & Headings:** `navy` (`#1E293B`) grounds headings, sidebar brand text, and primary reading copy. `secondary-text` (`#64748B`) handles metadata, captions, and supporting descriptions.
- **Semantic Status:** `success` (`#10B981`) marks confirmed requirements; `warning` (`#D97706`) highlights ambiguous statements needing clarification; `error` (`#DC2626`) signals critical missing information or destructive actions. Each status pairs a soft tinted container (`*-container`) with a high-contrast text tone (`on-*-container`).
- **Restraint:** Avoid decorative gradients, neon glows, or saturated background washes. Use `border` (`#E2E8F0`) and `surface` (`#FFFFFF`) over `background` (`#F8FAFC`) to separate regions cleanly.

```yaml
colors:
  brand-blue: "#0284C7"
  navy: "#1E293B"
  secondary-text: "#64748B"
  border: "#E2E8F0"
  border-strong: "#CBD5E1"
  primary: "#006398"
  on-primary: "#FFFFFF"
  primary-container: "#E7F2FF"
  on-primary-container: "#003351"
  secondary: "#1E293B"
  on-secondary: "#FFFFFF"
  secondary-container: "#F1F5F9"
  on-secondary-container: "#1E293B"
  background: "#F8FAFC"
  on-background: "#1E293B"
  surface: "#FFFFFF"
  on-surface: "#1E293B"
  surface-subtle: "#F1F5F9"
  on-surface-subtle: "#475569"
  outline: "#64748B"
  outline-variant: "#E2E8F0"
  success: "#0C875E"
  success-container: "#ECFDF5"
  on-success-container: "#065F46"
  warning: "#B36205"
  warning-container: "#FFFBEB"
  on-warning-container: "#92400E"
  error: "#DC2626"
  error-container: "#FEF2F2"
  on-error-container: "#991B1B"
```

## Typography

Scopely uses **Inter** across all display, headline, and body levels for crisp geometric legibility at every scale, paired with **JetBrains Mono** for character counters, inline technical tokens, and verbatim quotation metadata. Display and headline levels above `32px` include `-mobile` counterparts for responsive viewports.

```yaml
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 56px
    letterSpacing: -1.0px
  display-lg-mobile:
    fontFamily: "Inter"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Inter"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The application uses a **Fixed-Sidebar + Fluid Content Workspace** (`240px` left navigation rail on desktop, collapsible drawer on mobile/tablet) with a `1200px` max-width centered content container for reading-heavy screens like the Project Brief Editor and Landing Page. A strict `4px` / `8px` spacing grid governs all internal padding and gaps.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 32px
```

## Elevation & Depth

Scopely relies on **Low-Contrast Outlines and Tonal Layering** rather than heavy drop shadows. Primary cards sit as `#FFFFFF` (`surface`) over `#F8FAFC` (`background`) with crisp `1px` `#E2E8F0` (`border`) strokes and ultra-subtle ambient shadows (`0 1px 2px rgba(15, 23, 42, 0.04)`). Interactive hover states deepen the border to `#CBD5E1` (`border-strong`) rather than lifting elements dramatically. Glassmorphism and backdrop blurs are avoided.

## Shapes

Corners are clean and approachable without feeling playful: inputs, buttons, and small badges use `8px` (`DEFAULT`), cards and panels use `12px` (`md`), and large hero previews or modal containers use `16px` (`lg`). Status pills use `full` (`9999px`).

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, purposeful, and understated. Interactive state changes (button hovers, checkbox toggles, tab switches) resolve in `120ms`. Collapsible panels (such as the Original Request drawer) and toast notifications enter over `200ms` with a decelerating curve. Nothing bounces or loops decoratively except the active analysis progress indicator on the loading screen.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Clear, objective, and supportive—like a senior technical producer helping a freelancer protect their scope. Never hype-heavy or buzzword-laden.
- **Capitalisation:** Sentence case for body copy, form labels, and checklist items; Title Case for top-level navigation links, primary CTAs, and section headings.
- **Terminology:** Always distinguish **Confirmed** (explicitly stated in the request), **Unclear** (mentioned but undefined), and **Missing** / **To be confirmed** (absent from the request). Never present an assumption as a confirmed fact.
- **Action labels:** Use specific verb phrases (`Analyse Request`, `Copy All Questions`, `Save Changes`, `Edit Requirement`) rather than generic labels (`Submit`, `OK`).
- **Empty & future states:** Future functionality (such as Templates or Export/Download) is clearly marked with a subtle `Coming soon` badge rather than pretending to work.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
