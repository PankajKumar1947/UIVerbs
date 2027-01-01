## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## UIVerbs conventions

- Use pnpm. Use kebab-case filenames and PascalCase component names in templates. Preserve Astro route syntax and framework-required filenames.
- Prefer `@/` imports for modules under `src/`. Check existing components before creating new ones.
- Keep page shells in `src/layouts/`, reusable controls and navigation in `src/components/shared/`, and shadcn primitives in `src/components/ui/`.
- Group feature components under `src/components/home/`, `src/components/patterns/` or another named feature folder. Do not put individual files directly under `src/components/`.
- Build layouts, responsive states, spacing, typography, colors, dark mode and interactions with Tailwind utilities in the markup. Reuse existing theme tokens.
- Keep `src/styles/global.css` for Tailwind and shadcn setup, theme tokens, base defaults and reusable utilities. Avoid separate page and component stylesheets. Use scoped styles only for effects that are awkward to express with utilities, such as layered gradients or complex animation geometry.
- Run `pnpm build` after changes and check affected UI at desktop and mobile widths.

## Git

- Use Conventional Commits. Group each catalog subcategory’s demos, content and registration into one commit, for example `feat(animations/3d): add interactive 3D demos`. Avoid individual pattern commits.
