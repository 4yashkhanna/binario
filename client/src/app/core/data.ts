/** Seed data from the hand-off (section 9.2). Map points are in the Figma map box (1060 × 795). */
export interface Stop { name: string; x: number; y: number; label?: [number, number]; }
export interface Route {
  slug: string; name: string; days: number; from: number; color: string;
  stops: Stop[]; countries: string; pill: { text: string; x: number; y: number };
  img?: string; badgeLeft?: boolean;
}

// Figma section coordinates → map-box coordinates (the map sits at x 380, y 150 in the section).
const p = (name: string, x: number, y: number, lx?: number, ly?: number): Stop =>
  ({ name, x: x - 380, y: y - 150, label: lx != null && ly != null ? [lx - 380, ly - 150] : undefined });

export const ROUTES: Route[] = [
  {
    slug: 'alpine-line', name: 'The Alpine Line', days: 7, from: 1240, color: '#1E6F6A', countries: 'CH',
    img: 'pilatus',
    stops: [p('Zurich', 903.8, 620, 913.8, 596), p('Lucerne', 893.4, 634.5), p('Interlaken', 873.8, 648.9),
      p('Zermatt', 867.6, 672.8, 803.6, 672.8), p('St. Moritz', 945.2, 651, 957.2, 629)],
    pill: { text: 'Lucerne → Interlaken · 1 h 50 min', x: 843.8 - 380, y: 520 - 150 },
  },
  {
    slug: 'riviera-slow', name: 'Riviera Slow', days: 6, from: 980, color: '#C8402F', countries: 'FR, MC, IT',
    img: 'pc-nice',
    stops: [p('Nice', 858.2, 725.5, 824.2, 731.5), p('Monaco', 869.6, 722.4), p('Genoa', 903.8, 715.2, 905.8, 691.2),
      p('Cinque Terre', 928.6, 729.7), p('Florence', 965.9, 756.6, 977.9, 756.6)],
    pill: { text: 'Genoa → Cinque Terre · 1 h 30 min', x: 700 - 380, y: 772 - 150 },
  },
  {
    slug: 'imperial-capitals', name: 'Imperial Capitals', days: 8, from: 860, color: '#15302C', countries: 'CZ, AT, SK, HU',
    img: 'pc-prague', badgeLeft: true,
    stops: [p('Prague', 1032.1, 507.1, 1042.1, 485.1), p('Vienna', 1130.5, 566.1, 1116.5, 540.1), p('Bratislava', 1152.2, 574.4),
      p('Budapest', 1208.1, 607.5, 1220.1, 603.5)],
    pill: { text: 'Vienna → Budapest · 2 h 40 min', x: 1088.1 - 380, y: 637.5 - 150 },
  },
  {
    slug: 'atlantic-coast', name: 'Atlantic Coast', days: 5, from: 720, color: '#2F6FA3', countries: 'PT',
    img: 'pc-porto',
    stops: [p('Lisbon', 450.4, 833.2, 398.4, 827.2), p('Coimbra', 460.7, 785.6), p('Porto', 462.8, 750.4, 474.8, 738.4)],
    pill: { text: 'Lisbon → Porto · 2 h 50 min', x: 496.8 - 380, y: 780.4 - 150 },
  },
  {
    slug: 'lakes-lagoon', name: 'Lakes & Lagoon', days: 5, from: 790, color: '#B88A2E', countries: 'IT',
    stops: [p('Como', 907.9, 667.6), p('Milan', 914.1, 684.1), p('Verona', 965.9, 680), p('Venice', 1001.1, 682.1, 1013.1, 674.1)],
    pill: { text: 'Milan → Verona · 1 h 15 min', x: 1030 - 380, y: 700 - 150 },
  },
];

/** Stations for the hero search (every stop, plus the main-station names people type). */
export const STATIONS: { name: string; route: string; color: string }[] = ROUTES.flatMap(r =>
  r.stops.map(s => ({ name: s.name === 'Zurich' ? 'Zurich HB' : s.name, route: r.slug, color: r.color })));

export const findRoute = (from: string, to: string) => {
  const has = (r: Route, n: string) => r.stops.some(s => n.toLowerCase().startsWith(s.name.toLowerCase()));
  return { both: ROUTES.find(r => has(r, from) && has(r, to)), nearest: ROUTES.find(r => has(r, to)) ?? ROUTES.find(r => has(r, from)) };
};

/** Discover · the five stops of the Alpine Line, each with its own places, live weather and next train. */
export interface Place { name: string; time: string; img: string; w: number; h: number; }
export interface AlpineStop {
  name: string; lat: number; lng: number; bg: string; text: string; train: string; places: Place[];
}
export const ALPINE_STOPS: AlpineStop[] = [
  {
    name: 'Zurich', lat: 47.37, lng: 8.54, bg: 'discover-zurich', train: 'Lucerne in 41 min, every 30 min',
    text: 'The line starts at the top of Lake Zurich. Walk the lakeside promenade and the old town, then take a window seat south to Lucerne.',
    places: [
      { name: 'Lakeside promenade', time: '1 hour', img: 'zurich-promenade', w: 640, h: 800 },
      { name: 'Window seat to Lucerne', time: '41 minutes', img: 'train-window', w: 1600, h: 1067 },
    ],
  },
  {
    name: 'Lucerne', lat: 47.05, lng: 8.31, bg: 'discover-lucerne', train: 'Next train from Zurich 09:04',
    text: 'A lakeside city of covered wooden bridges, 41 minutes from Zurich. Two nights here leaves time for Mount Pilatus and a steamer across the lake.',
    places: [
      { name: 'Pilatus cogwheel railway', time: 'Half day', img: 'pilatus', w: 800, h: 1000 },
      { name: 'Chapel Bridge', time: '1 hour', img: 'pc-lucerne', w: 900, h: 600 },
      { name: 'Lake steamer', time: '2 hours', img: 'steamer', w: 800, h: 1000 },
    ],
  },
  {
    name: 'Interlaken', lat: 46.69, lng: 7.86, bg: 'discover-interlaken', train: 'From Lucerne 1 h 50 min',
    text: 'The town between two lakes, under the Jungfrau. The train from Lucerne climbs the Brünig Pass with turquoise water on both sides.',
    places: [
      { name: 'Lake Brienz from your seat', time: 'On the way in', img: 'interlaken-lake', w: 640, h: 800 },
      { name: 'Bernese Oberland peaks', time: 'Day trip', img: 'interlaken-peaks', w: 560, h: 700 },
    ],
  },
  {
    name: 'Zermatt', lat: 46.02, lng: 7.75, bg: 'discover-zermatt', train: 'From Interlaken 2 h 10 min',
    text: 'A car-free village at the foot of the Matterhorn. Ride the Gornergrat railway up for the view, and stay for the sunset on the peak.',
    places: [
      { name: 'Gornergrat railway', time: 'Half day', img: 'zermatt-gornergrat', w: 720, h: 890 },
      { name: 'Matterhorn at sunset', time: '1 hour', img: 'zermatt-village', w: 400, h: 500 },
    ],
  },
  {
    name: 'St. Moritz', lat: 46.5, lng: 9.84, bg: 'discover-stmoritz', train: 'Glacier Express from Zermatt 8 h',
    text: 'The end of the line, high in the Engadin. The Glacier Express gets here over the Albula viaducts, one of the great train rides of the Alps.',
    places: [
      { name: 'Albula viaducts', time: 'On the way in', img: 'stmoritz-viaduct', w: 400, h: 500 },
      { name: 'Engadin peaks', time: 'Day trip', img: 'stmoritz-albula', w: 400, h: 500 },
    ],
  },
];
/** Kept for anything that still wants Lucerne's places. */
export const PLACES = ALPINE_STOPS[1].places;

/** Postcards: live weather per city (Open-Meteo) and the euro rate (Frankfurter). */
export const POSTCARDS = [
  { city: 'Lucerne', stamp: 'LUZERN', lat: 47.05, lng: 8.31, currency: 'CHF', img: 'pc-lucerne', r: -4 },
  { city: 'Prague', stamp: 'PRAHA', lat: 50.08, lng: 14.44, currency: 'CZK', img: 'pc-prague', r: 3 },
  { city: 'Porto', stamp: 'PORTO', lat: 41.15, lng: -8.61, currency: 'EUR', img: 'pc-porto', r: -3 },
  { city: 'Nice', stamp: 'NICE', lat: 43.7, lng: 7.27, currency: 'EUR', img: 'pc-nice', r: 2 },
];
