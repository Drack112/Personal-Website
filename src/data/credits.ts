import { nf } from '@/data/icons'
import { profile } from '@/data/profile'
import { playlistUrl, tokusato, videoCategories } from '@/data/tokusato'

/** plain text, or a link as [text, url] */
type Piece = string | readonly [string, string]

export interface CreditFile {
  name: string
  icon: string
  rows: { key: string; value: Piece[] }[]
}

const links = (all: (readonly [string, string])[]) => all.flatMap((l, i): Piece[] => (i ? [', ', l] : [l]))

export const creditFiles: CreditFile[] = [
  {
    name: 'readme.md',
    icon: nf.bell,
    rows: [
      { key: 'about', value: ['This is a non-commercial fan portfolio.'] },
      { key: 'rights', value: ['Every trademark, character and video credited here belongs to its owners.'] },
      {
        key: 'removal',
        value: [
          'Own something shown here and want it removed? Reach me on ',
          ['GitHub', profile.links.github],
          ' or ',
          ['LinkedIn', profile.links.linkedin],
          ' and it goes away.',
        ],
      },
    ],
  },
  {
    name: 'luckyuro.txt',
    icon: nf.cookie,
    rows: [
      { key: 'work', value: ['Luckyuro, from Zyuden Sentai Kyoryuger'] },
      { key: 'rights', value: ['© TOEI COMPANY, LTD.'] },
      { key: 'used in', value: ['Boot screen, TV and “open the cookie”, as a fan tribute'] },
      {
        key: 'source',
        value: [
          'Fan posts on Tumblr by ',
          ...links([
            ['super-gif-taihen', 'https://super-gif-taihen.tumblr.com/'],
            ['yellowrabbitto', 'https://yellowrabbitto.tumblr.com/'],
            ['totally-addicted-to-twice', 'https://totally-addicted-to-twice.tumblr.com/'],
          ]),
        ],
      },
    ],
  },
  {
    name: 'tokusato-tv.txt',
    icon: nf.tv,
    rows: [
      { key: 'rights', value: [tokusato.rights] },
      { key: 'channel', value: [[tokusato.channel, tokusato.channelUrl]] },
      { key: 'playlists', value: links(videoCategories.map((c) => [c.title.toLowerCase(), playlistUrl(c)] as const)) },
      { key: 'player', value: ['Official YouTube embed. Nothing is re-hosted on this site; views count for the channel.'] },
    ],
  },
  {
    name: 'hellsing.txt',
    icon: nf.music,
    rows: [
      { key: 'work', value: ['Alucard and Hellsing'] },
      { key: 'rights', value: ['© Kouta Hirano, Shonen Gahosha'] },
      {
        key: 'music',
        value: ['A Left Foot Trapped in a Sensual Seduction, by Yasushi Ishii. The piano plays a fan-made MIDI of the intro.'],
      },
      {
        key: 'sprites',
        value: [
          'Walking frames from the ',
          ['sheet posted by Spawn248', 'https://www.deviantart.com/spawn248/art/Alucard-(hellsing)-sprite-sheet-1351888063'],
          ', as a fan tribute',
        ],
      },
    ],
  },
  {
    name: 'gothic-art.txt',
    icon: nf.sparkle,
    rows: [
      { key: 'used in', value: ['The Alucard theme, with recolours and animations made for this site'] },
      {
        key: 'furniture',
        value: [['Gothic RPG Furniture', 'https://xenophero.itch.io/gothic-rpg-furniture'], ' by @Xenophero on Itch.io'],
      },
      {
        key: 'items',
        value: [['Gothic Pixel Art Item Pack', 'https://karnationkarnage.itch.io/ultimate-gothic-item-pack'], ' by Karnation Karnage'],
      },
    ],
  },
  {
    name: 'murder-drones.txt',
    icon: nf.robot,
    rows: [
      { key: 'work', value: ['Murder Drones, created by Liam Vickers'] },
      { key: 'rights', value: ['© Glitch Productions'] },
      { key: 'music', value: ['AJ DiSpirito, played with the official YouTube embed'] },
      {
        key: 'sprites',
        value: [
          'V from the ',
          ['sheet by Indie1987', 'https://www.deviantart.com/indie1987/art/SD-V-(Murder-Drones)-Sprite-Sheet-1293440177'],
          ', visors from the ',
          ['base sheet by darck12exe', 'https://www.deviantart.com/darck12exe/art/Murder-Drone-(1.5)-Base-Sprite-Sheet-1045045098'],
          ', as a fan tribute',
        ],
      },
      { key: 'the rest', value: ['Scenery, icons and frames were made for this site'] },
    ],
  },
  {
    name: 'gopher.txt',
    icon: nf.go,
    rows: [
      { key: 'work', value: ['The Go gopher, designed by ', ['Renée French', 'https://go.dev/blog/gopher']] },
      { key: 'license', value: [['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/']] },
      { key: 'used in', value: ['The terminal, as ASCII'] },
      {
        key: 'source',
        value: [
          'Converted from the official artwork in ',
          ['golang/website', 'https://github.com/golang/website/tree/master/_content/doc/gopher'],
        ],
      },
    ],
  },
  {
    name: 'data.txt',
    icon: nf.globe,
    rows: [
      { key: 'profile', value: [['GitHub API', 'https://docs.github.com/rest']] },
      { key: 'listens', value: [['ListenBrainz', 'https://listenbrainz.org']] },
      { key: 'covers', value: [['Cover Art Archive', 'https://coverartarchive.org'], ', iTunes'] },
      { key: 'previews', value: [['iTunes Search API', 'https://performance-partners.apple.com/search-api'], ', YouTube'] },
    ],
  },
  {
    name: 'fonts.txt',
    icon: nf.code,
    rows: [
      { key: 'interface', value: [['Hack Nerd Font', 'https://www.nerdfonts.com/'], ' · MIT / Bitstream Vera license'] },
      { key: 'titles', value: [['Press Start 2P', 'https://fonts.google.com/specimen/Press+Start+2P'], ' · SIL OFL'] },
      { key: 'handwriting', value: [['Comic Neue', 'https://comicneue.com/'], ' · SIL OFL'] },
    ],
  },
]
