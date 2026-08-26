# Conversion templates and automatic theme routing

Website Factory does not assign one identical landing page to every business. It derives a **conversion experience** from the classified niche and then renders the same structured `WebsiteContent` through the most appropriate layout.

The layout decision is deterministic and therefore repeatable, testable, and independent from the AI provider. AI generates structured copy; the application controls UX, components, responsive behavior, animation, form placement, and WordPress output.

## Experience profiles

| Profile | Typical niches | Primary goal | Distinct modules |
|---|---|---|---|
| `expert` | accounting, legal, consulting, IT, generic | consultation and trust | expert process, consultation CTA, structured service proof |
| `appointment` | hairdresser, health and therapy | booking a time slot | interactive demo calendar, time-slot selection, booking CTA |
| `rapid_service` | electrician, plumbing, car service, transport | phone-first or fast response | prominent call CTA, location/problem checklist, service-area block |
| `project_showcase` | construction, carpentry, landscaping, cleaning, real estate | project estimate | presentation grid, project brief checklist, estimate CTA |
| `local_business` | hospitality and retail | visit, reservation, or order | location/visit card, offer checklist, direct contact actions |

The central mapping lives in:

```text
packages/contracts/src/index.ts
```

Use `resolveWebsiteExperience(niche)` when application code needs the profile.

## Visual themes

The profile controls **what the page needs**. The theme controls **how it feels**.

- `slate`: executive, cobalt, crisp contrast; recommended for professional and urgent-service niches.
- `warm`: editorial, atelier, warmer typography; recommended for beauty, hospitality, projects, and retail.
- `emerald`: calm, natural, restorative; recommended for health, cleaning, and landscaping.
- `auto`: generation-time selection that resolves to one of the three real themes according to the niche.

`auto` is accepted by generation jobs, but a generated `site` always stores the resolved concrete theme (`slate`, `warm`, or `emerald`). This keeps public rendering and export predictable.

## Rendering flow

```text
OPSI company
    ↓
niche classifier
    ↓
resolveWebsiteExperience(niche)
    ↓
resolveWebsiteTheme(niche, "auto")
    ↓
mock or OpenAI structured WebsiteContent
    ↓
WebsiteDemo React renderer
    ├── central demo URL
    ├── static production export
    └── WordPress classic-theme export
```

The shared public renderer is:

```text
apps/web/components/demo/website-demo.tsx
```

The premium CSS and browser interactions are shared by demo, static export, and WordPress export:

```text
apps/web/app/demo-site.css
apps/web/lib/demo-site-assets.ts
```

## WordPress production behavior

A published site can be exported as a classic WordPress theme. The export carries the resolved profile and theme into `inc/site-config.php` and produces the corresponding front-page experience.

Every generated theme supports:

- editable company, hero, service, benefit, about, FAQ, CTA, SEO, and footer content;
- Forminator contact-form integration;
- an appointment integration mode that can use Forminator, an external booking URL, or a trusted booking-plugin shortcode;
- fallback contact actions if a form or booking integration is not configured;
- responsive navigation, reveal animations, reduced-motion support, mobile call CTA, SEO fallback, and a WordPress setup screen.

For an `appointment` profile, the export form accepts:

```text
booking mode: auto | forminator | external | shortcode
booking Forminator ID
external booking URL
booking shortcode
```

Do not paste untrusted shortcodes. The shortcode field is intended for an administrator-controlled booking plugin installed on the customer WordPress instance.

## Adding a new niche

1. Add the niche to `nicheValues`.
2. Add it to `nicheExperienceMap`.
3. Add it to `nicheRecommendedThemeMap`.
4. Add a label in `apps/web/lib/labels.ts`.
5. Add local classifier rules and mock copy.
6. Run typecheck, tests, and the Docker build.

A new niche normally does **not** require a new codebase or new WordPress theme. Reuse an existing experience unless the customer journey is genuinely different.

## Adding a new experience

Only add another experience when its conversion path cannot be represented by the existing five. A new experience requires changes to:

- `websiteExperienceValues` and mappings;
- `website-experience.ts` presentation copy;
- `WebsiteDemo` hero/module routing;
- shared CSS/JS;
- WordPress front-page and Customizer behavior;
- tests and documentation.

## Validation checklist

```powershell
npm run typecheck
npm run test
docker compose up -d --build
docker compose ps
```

Then generate at least one company from each profile and verify:

- desktop and mobile layout;
- primary CTA destination;
- navigation anchors;
- demo disclaimer;
- form/booking fallback;
- publication and static export;
- WordPress theme install, Customizer changes, Forminator submission, and mobile call action.
