# AHBA Content Operations Tracker — Design System

## Product concept
A publishing operations workbench: the calm, dependable desk where a content team plans, publishes, qualifies leads, manages assets, and reports outcomes.

## Art direction
Pearl-white work surfaces, forest-green actions, quiet botanical neutrals, precise editorial typography, compact operational density. The interface should feel like a well-organized production desk rather than a glassy consumer dashboard.

Qualities: clear, composed, practical.
Avoid: oversized hero banners, decorative gradients behind every card, neon accents, excessive uppercase labels, redundant helper copy, and ornamental motion.

## Color roles
- Page background: #F2F6F2
- Raised surface: #FFFFFF
- Subtle surface: #F7FAF7
- Border: #E1E9E2
- Primary text: #1B3024
- Secondary text: #718276
- Primary action / forest: #216747
- Forest accent: #367653
- Positive: #287A50
- Warning: #9A6B1B
- Danger: #B83F4C
- Focus ring: rgba(57,129,91,.12)

## Typography
Use the system UI stack: Inter when available, then ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif.
- Page title: 28–34px, weight 700–750, tight tracking.
- Section title: 16–18px, weight 700.
- Body: 13–15px, weight 400–500.
- Metadata: 11–12px, weight 500.
Avoid tracked uppercase as a default; reserve it for short utility labels.

## Layout and density
- Desktop content max width: 1440px; 30–38px horizontal gutters.
- Tablet: 20–24px gutters; collapse multi-column panels before content becomes cramped.
- Mobile: 13–16px gutters; single-column panels; controls remain touch-friendly.
- Card radius: 14–16px. Hero radius: 18px. Inputs/buttons: 10px.
- Card padding: 14–20px. Use 8px rhythm.
- Prefer compact summaries and visible operational actions over oversized decorative introductions.

## Components
- Cards: white surface, 1px border, subtle shadow; no heavy blur.
- Primary buttons: forest green, 40px minimum height, 10px radius.
- Secondary buttons: white with quiet border and forest text.
- Inputs: white, neutral border, visible green focus ring.
- Navigation: white floating bar, active item uses pale green fill and forest text.
- Status: use semantic green/amber/red, never color alone; include text labels.
- Tables and lists: prioritize scanability, aligned metadata, compact row spacing, and clear empty/loading/error states.

## Motion
Use short, purposeful transitions (160–220ms), small hover lift on desktop, and restrained view entrance. Respect prefers-reduced-motion. Never animate layout in ways that delay task completion.

## Accessibility
Maintain visible keyboard focus, semantic headings and labels, meaningful button names, sufficient contrast, touch targets around 40–44px, and reduced-motion support. Status must not rely on color alone.

## Responsive validation matrix
Check 360px and 390px mobile, 768px tablet, 1024px small laptop, 1440px desktop, and 1920px ultrawide at 75%, 100%, and 150% zoom where practical.

## Preservation contract
Visual changes must not alter Supabase schema/configuration, authentication, RLS, records, uploads, imports, exports, permissions, route IDs, existing event handlers, or business logic. Test core interactions after styling changes.
