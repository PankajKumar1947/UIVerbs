# UIVerbs — Design reference library MVP

Help developers find a design they can describe but can’t name, try it, and copy a prompt that reproduces it.

## 1. Organize by what the developer wants to build

Give each pattern one primary category and subcategory. Use tags for overlapping traits. Keep navigation two levels deep and show only groups with published examples.

| Category | Subcategories | Example |
| --- | --- | --- |
| Animations | Scroll, Hover, Text, Page transitions | Timeline Fill → Scroll |
| Sections | Hero, Services, Features, Pricing | Spinning Globe Hero → Hero |
| Components | Buttons, Cards, Navigation, Loaders | Magnetic Button → Buttons |
| Styles | UI, Illustration, Backgrounds, Typography | Line Art → Illustration |

Classify by what the prompt delivers. A reusable stacking effect belongs under **Animations → Scroll**. A complete services section using that effect belongs under **Sections → Services**. If the same demo answers both searches, publish it once and add tags such as `services`, `cards` and `scroll`.

## 2. Browse, try, copy

- **Home** introduces UIVerbs with live examples, featured patterns and a link to the library.
- **Library** combines search and a responsive preview grid with a sidebar for categories, subcategories and saved patterns. On mobile, use the Browse categories toggle. Each card includes a live demo, name and interaction cue such as “Scroll to try”.
- **Search** matches names, aliases, plain-language descriptions and tags. Filter by category and subcategory. Searching “line fills as I scroll” should surface Timeline Fill.
- **Pattern page** shows the same interactive demo at full size, a short explanation, when to use it, a visible prompt with a Copy button and related patterns. Confirm a successful copy. Let people replay motion and try scroll effects on touchscreens.

Every pattern requires a working, code-based demo. No videos or static substitutes. For styles, let visitors change something meaningful, such as line weight in a line art illustration or blur in a glass panel. Provide touch and keyboard controls for hover effects.

## 3. Manage content in JSON

Use Astro static generation, TypeScript and Tailwind CSS. Use React only for interactive previews that need it. Keep search in the browser. No database, accounts, CMS or AI API.

Keep category names, subcategory names, slugs and short introductions in `content/categories.json`. Store each pattern in `content/patterns/<slug>.json`. Use the filename as the permanent URL slug.

Example for `content/patterns/timeline-fill.json`

```json
{
  "name": "Timeline Fill",
  "category": "animations",
  "subcategory": "scroll",
  "aliases": ["Scroll Progress Timeline", "Animated Timeline"],
  "tags": ["vertical", "progress", "steps", "process"],
  "description": "A vertical line fills as you scroll, lighting up each step as you reach it.",
  "useCase": "Show progress through a project roadmap or a series of onboarding steps.",
  "demo": {
    "component": "TimelineFill",
    "instruction": "Scroll inside the timeline",
    "props": { "steps": 4, "accent": "#b8e635" }
  },
  "prompt": "Create a responsive vertical timeline. As the user scrolls, fill a gray track with lime from the first milestone to the last. Activate each dot when the fill reaches it. Reverse the effect on upward scroll. Keep all labels readable and show the complete timeline when reduced motion is enabled."
}
```

Each entry names a registered demo component. Use JSON properties to create variations of existing demos. A new interaction requires a component once. Derive related patterns from shared subcategories and tags.

## 4. Make every pattern discoverable

| Page | Example URL |
| --- | --- |
| Landing page | `/` |
| Library | `/patterns/` |
| Category | `/patterns/animation/`, `/patterns/sections/`, `/patterns/components/`, `/patterns/styles/` |
| Subcategory | `/patterns/animation/scroll/` |
| Pattern | `/patterns/animation/timeline-fill/` |

Keep pattern URLs independent of subcategories. A category change requires a redirect from the previous URL. Reserve subcategory slugs within each category. Give each category and subcategory a useful introduction and direct links to its patterns.

- Generate static HTML with a unique title, one H1, description, breadcrumbs, prompt and related links. For example, use “Timeline Fill on Scroll – Live Demo & AI Prompt | UIVerbs” for the demo above.
- Generate canonical URLs and an XML sitemap. Keep search results, filter combinations and alias variants out of the index.
- Reserve space for demos, load them as cards approach the viewport and pause offscreen animations. Respect reduced motion.

## 5. Publishing and launch check

Add the JSON file and any new demo component, then push to Git. Validate required fields, category pairs, unique slugs and registered components and their properties before deployment. Rebuild pages, search and sitemap automatically.

The MVP is ready when someone can find an effect without knowing its name, try it on both mobile and desktop, and copy a usable prompt. Verify that adding one JSON entry with an existing demo publishes a linked, searchable page without editing any templates.
