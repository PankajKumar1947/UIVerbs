# UIVerbs

## Project structure

Use kebab-case filenames and PascalCase component names in Astro templates. Keep the root of `src/components/` free of individual files.

- `src/layouts/` contains page layouts.
- `src/components/shared/` contains reusable controls and site navigation.
- `src/components/home/` and `src/components/patterns/` contain feature-specific components.
- `src/components/ui/` contains shadcn primitives.
- `src/pages/` defines routes using Astro's filename conventions.
- `src/lib/` contains catalog helpers and demo behavior.

Any static assets, like images, can be placed in the `public/` directory.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `pnpm install`             | Installs dependencies                            |
| `pnpm dev`             | Starts local dev server at `localhost:4321`      |
| `pnpm build`           | Build your production site to `./dist/`          |
| `pnpm preview`         | Preview your build locally, before deploying     |
| `pnpm astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `pnpm astro -- --help` | Get help using the Astro CLI                     |

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).

## UIVerbs deployment

Set `SITE_URL` to the public HTTPS origin before running `pnpm build`. Cloudflare Pages can also supply `CF_PAGES_URL`. Without either value the build omits absolute canonical links and the sitemap so local URLs never enter the search index through these tags.

Pattern entries live in `content/patterns/`. Use an existing demo identifier from `src/lib/catalog.ts` or add a corresponding implementation in `src/components/patterns/pattern-demo.astro` and `src/lib/demos.ts`. The filename determines the permanent pattern URL.

## Pattern playground

Each detail page uses the reusable preview, customization and prompt panels in `src/components/patterns/playground/`. Define controls in `src/lib/pattern-settings.ts` and read their values in the demo. A pattern's JSON prompt can include tokens such as `{{duration}}`. Both the gallery copy button and the initial detail page resolve them at build time. Unknown tokens fail the build.

Share links store changed design settings in the URL fragment. Device width and playback position affect only the preview. Reset restores defaults, while Restart keeps the current settings.
