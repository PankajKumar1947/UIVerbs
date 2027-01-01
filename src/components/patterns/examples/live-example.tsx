import Keepsakes from "./keepsakes";
import StyleFields from "./style-fields";
import Intros from "./intros";
import Press from "./press";
import Lettering from "./lettering";
import Lenses from "./lenses";
import Exhibits from "./exhibits";
import StyleDetails from "./style-details";
import StyleLayouts from "./style-layouts";
import StyleTypography from "./style-typography";
import StyleBackgrounds from "./style-backgrounds";
import StyleIllustration from "./style-illustration";
import StyleUI from "./style-ui";
import Charts from "./charts";
import Mobile from "./mobile";
import Forms from "./forms";
import Loaders from "./loaders";
import Navigation from "./navigation";
import Footer from "./footer";
import Portfolio from "./portfolio";
import Proof from "./proof";
import Reviews from "./reviews";
import Pricing from "./pricing";
import Features from "./features";
import Hero from "./hero";
import Spatial from "./spatial";
import Actions from "./actions";
import Pointer from "./pointer";
import { useEffect, useRef, useState } from "react";
import type { ComponentType } from "react";
import type { ExampleProps } from "./types";
import { families } from "@/lib/example-families";
import Text from "./text";
const components: Record<string, ComponentType<ExampleProps>> = {
  keepsakes: Keepsakes,
  stylescapes: StyleFields,
  intros: Intros,
  press: Press,
  lettering: Lettering,
  lenses: Lenses,
  exhibits: Exhibits,
  styledetails: StyleDetails,
  stylelayout: StyleLayouts,
  styletype: StyleTypography,
  stylebg: StyleBackgrounds,
  styleart: StyleIllustration,
  styleui: StyleUI,
  charts: Charts,
  mobile: Mobile,
  forms: Forms,
  loaders: Loaders,
  navigation: Navigation,
  footer: Footer,
  portfolio: Portfolio,
  proof: Proof,
  reviews: Reviews,
  pricing: Pricing,
  features: Features,
  hero: Hero,
  spatial: Spatial,
  actions: Actions,
  pointer: Pointer,
  text: Text,
};
interface Props {
  family: string;
  variant: string;
  instruction: string;
}
export default function LiveExample({ family, variant, instruction }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [revision, restart] = useState(0);
  const [values, set] = useState({ duration: 650, level: 60, hue: 0 });
  const [visible, show] = useState(false);
  const [reduced, reduce] = useState(false);
  const [paused, pause] = useState(false);
  useEffect(() => {
    const root = ref.current!;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const motion = () => reduce(media.matches);
    const observer = new IntersectionObserver(([entry]) =>
      show(entry.isIntersecting),
    );
    observer.observe(root);
    const configure = () =>
      set({
        duration: Number(root.dataset.duration ?? 650),
        level: Number(root.dataset.level ?? 60),
        hue: Number(root.dataset.hue ?? 0),
      });
    const reset = () => {
      restart((n) => n + 1);
      pause(false);
    };
    motion();
    configure();
    root.addEventListener("configure", configure);
    root.addEventListener("restart", reset);
    media.addEventListener("change", motion);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", motion);
      root.removeEventListener("configure", configure);
      root.removeEventListener("restart", reset);
    };
  }, []);
  const Scene = components[family];
  if (!Scene || !families[family]?.includes(variant))
    throw Error("Unregistered example " + variant);
  const loop = instruction.includes("Pause");
  return (
    <div
      ref={ref}
      data-demo="Example"
      data-example={variant}
      className="@container relative isolate aspect-[1.56] overflow-hidden rounded-[17px] bg-[#ececf4] text-zinc-950 [color-scheme:light]"
    >
      <div
        className="surface grid size-full place-items-center overflow-hidden text-[4cqw] leading-tight -outline-offset-4"
        tabIndex={0}
        role="group"
        aria-label={variant.replaceAll("-", " ") + " demo"}
        style={{
          filter: values.hue ? "hue-rotate(" + values.hue + "deg)" : undefined,
        }}
      >
        <Scene
          key={revision}
          variant={variant}
          duration={reduced ? 1 : values.duration}
          level={values.level}
          playing={visible && !paused && !reduced}
          reduced={reduced}
        />
      </div>
      <span className="pointer-events-none absolute top-2.5 left-2.5 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
        {instruction}
      </span>
      <div className="absolute top-2 right-2 flex gap-1 text-white">
        {loop && !reduced && (
          <button
            aria-label={paused ? "Resume" : "Pause"}
            onClick={() => pause(!paused)}
            className="grid size-7 place-items-center rounded-full bg-black/50 text-xs"
          >
            {paused ? "▶" : "Ⅱ"}
          </button>
        )}
        <button
          aria-label="Reset example"
          title="Reset example"
          onClick={() => restart((n) => n + 1)}
          className="grid size-7 place-items-center rounded-full bg-black/50 text-base"
        >
          ↺
        </button>
      </div>
    </div>
  );
}
