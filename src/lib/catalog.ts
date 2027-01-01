import categories from "../../content/categories.json";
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
  "Timeline",
  "Mesh",
  "Ripple",
] as const;
const text = z.string().trim().min(1);
const schema = z.object({
  name: text,
  category: text,
  subcategory: text,
  description: text,
  useCase: text,
  prompt: text,
  aliases: z.array(text),
  tags: z.array(text),
  demo: z.strictObject({
    component: z.enum(demos),
    instruction: text,
    props: z
      .strictObject({
        accent: z
          .string()
          .regex(/^#[0-9a-f]{6}$/i)
          .optional(),
        steps: z.number().int().min(2).max(4).optional(),
      })
      .optional(),
  }),
});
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
    if (p.demo.props && p.demo.component !== "Timeline")
      throw new Error("Unexpected demo props in " + file);
    return { ...p, slug };
  })
  .sort(
    (a, b) => demos.indexOf(a.demo.component) - demos.indexOf(b.demo.component),
  );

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
export const libraryPages = [
  {
    name: "All patterns",
    intro: "Explore live UI demos and copy prompts for your next project.",
    items: patterns,
    url: "/patterns/",
  },
  ...sections.map((s) => ({
    ...s,
    name: s.sub ? s.name + " " + groups[s.category].name : s.name,
    url: categoryUrl(s.category, s.sub),
  })),
];
const urls = [...libraryPages.map((s) => s.url), ...patterns.map(patternUrl)];
if (new Set(urls).size !== urls.length)
  throw new Error("Duplicate pattern or subcategory URL");
