import circle from "@/assets/shapes/circle.svg?raw";
import cross from "@/assets/shapes/cross.svg?raw";
import battery from "@/assets/drones/icons/battery.png";
import flake from "@/assets/drones/icons/flake.png";
import hunt from "@/assets/drones/icons/hunt.png";
import solver from "@/assets/drones/icons/solver.png";
import visor from "@/assets/drones/icons/visor.png";
import skull from "@/assets/drones/skull.svg?raw";
import solverMark from "@/assets/drones/solver.svg?raw";
import memphis from "@/assets/shapes/memphis.svg?raw";
import square from "@/assets/shapes/square.svg?raw";
import squiggle from "@/assets/shapes/squiggle.svg?raw";
import tri from "@/assets/shapes/tri.svg?raw";
import cookie from "@/assets/sprites/cookie.svg";
import candle from "@/assets/vampire/icons/candle.png";
import crucifix from "@/assets/vampire/icons/crucifix.png";
import eye from "@/assets/vampire/icons/eye.png";
import feather from "@/assets/vampire/icons/feather.png";
import rose from "@/assets/vampire/icons/rose.png";
import ruby from "@/assets/vampire/icons/ruby.png";
import vampire from "@/assets/vampire/icons/vampire.png";

import { copperNine } from "./copperNine";
import { vampireHall, type Scene } from "./vampireHall";

export type PadButton = "✕" | "○" | "△" | "□";

export interface Shape {
  svg: string;
  size: [number, number];
}

// colours, frames and orb live in styles/themes/<name>.css
export interface ThemeSpec {
  name: string;
  noise: readonly [number, number, number];
  /** how the screen is taken over on the way in; TV static when missing */
  shift?: "bats" | "claws";
  /** drawn over the default grid */
  sprite?: string;
  /** replaces the whole default background */
  scene?: Scene;
  /** icons shown instead of the △ ○ ✕ □ glyphs */
  pad?: Record<PadButton, string>;
  /** ornament on the walkman */
  badge?: string;
  shapes: Shape[];
  colors: string[];
  falling?: boolean;
  disc: [string, string];
}

const img = (src: string) => `<img src="${src}" alt="">`;

export type Theme = "original" | "mizer" | "drones";

export const themes: Record<Theme, ThemeSpec> = {
  original: {
    name: "ORIGINAL",
    noise: [0.9, 1.05, 0.95],
    sprite: cookie,
    shapes: [
      { svg: tri, size: [14, 38] },
      { svg: tri, size: [14, 38] },
      { svg: circle, size: [14, 38] },
      { svg: cross, size: [14, 38] },
      { svg: square, size: [14, 38] },
      { svg: memphis, size: [8, 18] },
      { svg: memphis, size: [8, 18] },
      { svg: squiggle, size: [26, 48] },
    ],
    colors: [
      "var(--lime)",
      "var(--orange)",
      "var(--gold)",
      "var(--teal)",
      "var(--cream)",
    ],
    disc: ["#478f62", "#fef274"],
  },
  mizer: {
    name: "GOTHIC",
    noise: [1.2, 0.62, 0.74],
    shift: "bats",
    scene: vampireHall,
    pad: { "△": eye, "○": vampire, "✕": rose, "□": candle },
    badge: rose,
    shapes: [
      { svg: img(rose), size: [26, 46] },
      { svg: img(rose), size: [26, 46] },
      { svg: img(ruby), size: [16, 24] },
      { svg: img(crucifix), size: [24, 38] },
      { svg: img(feather), size: [22, 36] },
    ],
    colors: ["var(--orange)"],
    falling: true,
    disc: ["#7d1129", "#c9a961"],
  },
  drones: {
    name: "DRONES",
    noise: [0.95, 0.75, 1.25],
    shift: "claws",
    scene: copperNine,
    pad: { "△": solver, "○": visor, "✕": hunt, "□": battery },
    badge: battery,
    shapes: [
      { svg: img(flake), size: [12, 22] },
      { svg: img(flake), size: [12, 22] },
      { svg: solverMark, size: [22, 40] },
      { svg: skull, size: [18, 30] },
      { svg: img(battery), size: [18, 28] },
      { svg: img(hunt), size: [18, 28] },
    ],
    colors: ["var(--orange)", "var(--gold)", "var(--lime)"],
    falling: true,
    disc: ["#5e2996", "#fdde14"],
  },
};
