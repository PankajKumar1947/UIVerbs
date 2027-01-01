import { families } from "./example-families";
import categories from "../../content/categories.json";
import { effects } from "./scroll-effects";
import { z } from "astro/zod";

type Group = { name: string; intro: string };
export const groups: Record<
  string,
  Group & { subcategories: Record<string, Group> }
> = categories;
const demos = [
  "Layers",
  "Scramble",
  "Magnet",
  "Globe",
  "Deck",
  "Lines",
  "Mesh",
  "Ripple",
] as const;
const text = z.string().trim().min(1);
const schema = z.object({
  name: text,
  category: text,
  subcategory: text,
  description: text,
  howItWorks: text.optional(),
  useCase: text,
  prompt: text,
  aliases: z.array(text),
  tags: z.array(text),
  demo: z.discriminatedUnion("component", [
    z.strictObject({
      component: z.literal("Example"),
      instruction: text,
      props: z
        .strictObject({ family: text, variant: text })
        .refine(
          (p) => families[p.family]?.includes(p.variant),
          "Unknown example",
        ),
    }),
    z.strictObject({ component: z.enum(demos), instruction: text }),
    z.strictObject({
      component: z.literal("Timeline"),
      instruction: text,
      props: z.strictObject({
        steps: z.number().int().min(2).max(4),
        accent: z.string().regex(/^#[0-9a-f]{6}$/i),
      }),
    }),
    z.strictObject({
      component: z.literal("Scroll"),
      instruction: text,
      props: z.strictObject({ effect: z.enum(effects) }),
    }),
  ]),
});
function rank(p: Pattern) {
  if (p.demo.component === "Scroll")
    return demos.length + effects.indexOf(p.demo.props.effect);
  if (p.demo.component === "Timeline")
    return demos.length + effects.indexOf("reading-progress") - 0.5;
  if (p.demo.component === "Example")
    return (
      demos.length +
      effects.length +
      Object.keys(families).indexOf(p.demo.props.family) * 100 +
      families[p.demo.props.family].indexOf(p.demo.props.variant)
    );
  return demos.indexOf(p.demo.component);
}
export type Pattern = z.infer<typeof schema> & { slug: string };
const files = import.meta.glob("../../content/patterns/*.json", {
  eager: true,
  import: "default",
});
export const patterns: Pattern[] = Object.entries(files)
  .map(([file, raw]) => {
    const slug = file.split("/").pop()!.slice(0, -5);
    const p = schema.parse(raw);
    if (
      !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) ||
      !groups[p.category]?.subcategories[p.subcategory]
    )
      throw new Error("Invalid slug or category in " + file);
    return { ...p, slug };
  })
  .sort((a, b) => rank(a) - rank(b));

export const sections = Object.entries(groups).flatMap(([key, group]) => {
  const items = patterns.filter((p) => p.category === key);
  return !items.length
    ? []
    : [
        { path: key, category: key, sub: "", items, ...group },
        ...Object.entries(group.subcategories)
          .map(([sub, data]) => ({
            path: key + "/" + sub,
            category: key,
            sub,
            items: items.filter((p) => p.subcategory === sub),
            ...data,
          }))
          .filter((s) => s.items.length),
      ];
});

export function categoryUrl(category: string, child?: string) {
  const segment = category === "animations" ? "animation" : category;
  return "/patterns/" + segment + "/" + (child ? child + "/" : "");
}
export function patternUrl(p: Pattern) {
  return categoryUrl(p.category, p.slug);
}
export const categoriesWithPatterns = sections.filter((s) => !s.sub);
// Rotate through interaction types so visitors see a varied first screen.
const queues = new Map<string, Pattern[]>();
for (const pattern of patterns) {
  if (!pattern.tags.includes("reels")) continue;
  const key = pattern.category + "/" + pattern.subcategory;
  const queue = queues.get(key) ?? [];
  queue.push(pattern);
  queues.set(key, queue);
}
const picks: Pattern[] = [];
while (queues.size) {
  for (const [key, queue] of queues) {
    picks.push(queue.shift()!);
    if (!queue.length) queues.delete(key);
  }
}
export const reelPicks = {
  name: "Reel Picks",
  intro:
    "Try the scroll reveals, kinetic type and interactive galleries you’ve seen in design reels.",
  items: picks,
  url: "/patterns/reels/",
};
export const libraryPages = [
  {
    name: "All patterns",
    intro: "Explore live UI demos and copy prompts for your next project.",
    items: [...picks, ...patterns.filter((p) => !p.tags.includes("reels"))],
    url: "/patterns/",
  },
  reelPicks,
  ...sections.map((s) => ({
    ...s,
    name: s.sub
      ? s.category === "styles" && s.sub !== "ui"
        ? s.name
        : s.sub === "services"
          ? "Service Sections"
          : s.name + " " + groups[s.category].name
      : s.name,
    url: categoryUrl(s.category, s.sub),
  })),
];
const urls = [...libraryPages.map((s) => s.url), ...patterns.map(patternUrl)];
if (new Set(urls).size !== urls.length)
  throw new Error("Duplicate pattern or subcategory URL");
