import { computed } from "vue";

import { requests } from "@/composables/useRequests";
import { found } from "@/composables/useSecrets";
import { clips } from "@/data/clips";
import { nf } from "@/data/icons";
import { dronesSoundtrack, maliceMizerMix, midnightMix } from "@/data/mix";
import { playlistUrl, tokusato, videoCategories } from "@/data/tokusato";

import type { Category } from "../types";

const pad = (n: number) => String(n).padStart(2, "0");
const thumbUrl = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;

const fixed: Category[] = [
  ...videoCategories.map((c) => ({
    id: c.id,
    group: "TOKUSATSU",
    skin: c.skin,
    title: c.title,
    subtitle: c.subtitle,
    icon: nf.tv,
    link: playlistUrl(c),
    linkLabel: "playlist",
    via: { name: tokusato.channel, url: tokusato.channelUrl, text: "via" },
    items: c.items.map((e) => ({
      num: `EP${pad(e.ep)}`,
      title: e.title,
      thumb: thumbUrl(e.id),
      screen: {
        kind: "youtube" as const,
        key: e.id,
        id: e.id,
        ep: e.ep,
        playlistId: c.playlistId,
        title: e.title,
        label: `EP ${pad(e.ep)}`,
        fill: c.pillarboxed,
      },
    })),
  })),
  {
    id: "midnight-mix",
    group: "MUSIC",
    title: "MIDNIGHT MIX",
    subtitle: "late-night music for code projects",
    icon: nf.music,
    link: midnightMix.url,
    linkLabel: "youtube",
    via: {
      name: midnightMix.channel,
      url: midnightMix.channelUrl,
      text: "my own mix by",
    },
    items: [
      {
        num: "MIX",
        title: midnightMix.title,
        thumb: thumbUrl(midnightMix.id),
        screen: {
          kind: "youtube" as const,
          key: midnightMix.id,
          id: midnightMix.id,
          ep: 1,
          playlistId: "",
          title: midnightMix.title,
          label: "MIX",
        },
      },
    ],
  },
  {
    id: "malice-mizer",
    group: "MUSIC",
    title: "MALICE MIZER",
    subtitle: "gothic mix",
    icon: nf.music,
    link: maliceMizerMix.url,
    linkLabel: "youtube",
    via: {
      name: maliceMizerMix.channel,
      url: maliceMizerMix.channelUrl,
      text: "mix by",
    },
    items: [
      {
        num: "MIX",
        title: maliceMizerMix.title,
        thumb: thumbUrl(maliceMizerMix.id),
        theme: "mizer",
        screen: {
          kind: "youtube" as const,
          key: maliceMizerMix.id,
          id: maliceMizerMix.id,
          ep: 1,
          playlistId: "",
          title: maliceMizerMix.title,
          label: "MIZER",
        },
      },
    ],
  },
  {
    id: "murder-drones",
    group: "MUSIC",
    title: "MURDER DRONES",
    subtitle: "original soundtrack",
    icon: nf.music,
    via: {
      name: dronesSoundtrack.channel,
      url: dronesSoundtrack.channelUrl,
      text: "music by",
    },
    items: [...dronesSoundtrack.tracks, dronesSoundtrack.hidden].map((t, i) => ({
      num: `TRK${pad(i + 1)}`,
      title: t.title,
      thumb: thumbUrl(t.id),
      screen: {
        kind: "youtube" as const,
        key: t.id,
        id: t.id,
        ep: i + 1,
        playlistId: "",
        title: t.title,
        label: `TRK ${pad(i + 1)}`,
      },
    })),
  },
  {
    id: "luckyuro-cam",
    group: "CLIPS",
    title: "LUCKYURO CAM",
    subtitle: "cookie spy clips",
    icon: nf.cookie,
    items: clips.map((c, i) => ({
      num: `CLIP${pad(i + 1)}`,
      title: `Luckyuro clip ${pad(i + 1)}`,
      screen: {
        kind: "image" as const,
        key: c.name,
        url: c.url,
        title: `Luckyuro clip ${pad(i + 1)}`,
        label: `CH ${pad(i + 1)}`,
      },
    })),
  },
];

function requestsCategory(): Category {
  return {
    id: "requests",
    group: "WALKMAN",
    title: "WALKMAN REQUESTS",
    subtitle: "full songs picked on the walkman",
    icon: nf.cassette,
    items: requests.value.map((r, i) => ({
      num: `REQ${pad(i + 1)}`,
      title: `${r.name} · ${r.artist}`,
      thumb: thumbUrl(r.id),
      screen: {
        kind: "youtube" as const,
        key: r.id,
        id: r.id,
        ep: 1,
        playlistId: "",
        title: `${r.name} · ${r.artist}`,
        label: `REQ ${pad(i + 1)}`,
      },
    })),
  };
}

/** the drones shelf with the hidden track on it */
export const knifeShelf = fixed.find((c) => c.id === "murder-drones")!;
const knife = dronesSoundtrack.hidden.id;
const plainShelf = {
  ...knifeShelf,
  items: knifeShelf.items.filter((i) => i.screen.key !== knife),
};

export function useVideoCatalog() {
  return computed<Category[]>(() => {
    const shelves = found.value["drones-music"]
      ? fixed
      : fixed.map((c) => (c === knifeShelf ? plainShelf : c));
    return requests.value.length ? [...shelves, requestsCategory()] : shelves;
  });
}
