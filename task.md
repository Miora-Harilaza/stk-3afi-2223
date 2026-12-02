# STK 3AFI — design
Warm editorial concert program: full-bleed atmosphere within a framed photographic hero, with deep plum, warm ivory and amber. Hero image is illustrative, never represented as a photo of the choir.
- Palette: paper #faf7f0, ink #261921, burgundy #702940, muted #74686c, gold #efc174, hairline #e9dfd4.
- Typography: Playfair Display for large editorial display type, with italic accent lines; DM Sans for navigation, utility and body. Spaced uppercase labels distinguish section markers.
- Layout: desktop masthead, large inset hero, 3-column activity cards with a burgundy lead card, generous editorial margins. Lower sections alternate paper, white and plum. Single-column on small screens.
- Components: rounded-pill action links, fine icon circles, restrained corner rounding, quiet hover transitions, reduced-motion support, visible focus rings. Admin uses the same palette in a concise dashboard with navigation, forms and data tables.
# Build
React/Vite web only. oRPC public events, authorized member directory and contact submission; admin-only data, mutations and JSON backup. PostgreSQL schema for members, events, calendar, entries, messages and auth; production uses Neon; local preview uses PGlite when Neon is not configured. Better Auth admin sign-in with email/password and managed Google; roles assigned server-side only. Public content in Malagasy and French; Malagasy is initial language.
