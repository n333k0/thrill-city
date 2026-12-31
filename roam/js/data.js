// Places that are not rides or stages. Positions are illustrative, on the map grid of v2/js/parkmap.js (same list and wording as map/map.js).
import { toW } from './units.js?r=2';
export const TBC = '2027 to be confirmed';
export const RAN_2025 = ['tatsu', 'throttle', 'viper', 'revolution', 'ninja', 'carousel'];
export const GATE = { g: [18.6, 16.4] };                 // moved a little west of the old map's spot, clear of the coaster that wraps the north end
export const STAGE_AT = [[15.2, 21.5], null, null];       // Stage 01 sits beside the entrance plaza
const W2 = (a) => a.map((o) => { const [x, z] = toW(o.g[0], o.g[1]); return { ...o, x, z }; });
export const ART = W2([
  { id: 'a1', name: 'Olivia Steele', what: 'Neon text.', g: [31.9, 37.5], look: 'neon' },
  { id: 'a2', name: "Maejor's Vibration Forest", what: 'A forest of healing-frequency sound.', g: [13.3, 69.8], look: 'forest' },
  { id: 'a3', name: 'Secular Sabbath', what: 'Ambient calm area. Sit down for a minute.', g: [27.4, 87.7], look: 'dome' },
  { id: 'a4', name: 'Punkmetender', what: 'Butterfly street art.', g: [39.7, 48.8], look: 'wall' },
  { id: 'a5', name: 'Liquid PXL', what: 'LED sculpture, from Los Angeles.', g: [52.7, 81.2], look: 'led' },
]);
export const FOOD = W2([
  { id: 'f1', name: 'Bar by the gate', kind: 'bar', what: 'Full bar with cocktails and mocktails, as in 2025.', g: [24.6, 23.4] },
  { id: 'f2', name: 'Bar by Stage 02', kind: 'bar', what: 'Full bar with cocktails and mocktails, as in 2025.', g: [48.0, 66.5] },
  { id: 'f3', name: 'Bar on the west side', kind: 'bar', what: 'Full bar with cocktails and mocktails, as in 2025.', g: [17.4, 60.2] },
  { id: 'f4', name: 'Food trucks, centre', kind: 'food', what: 'Food trucks, as in 2025.', g: [40.3, 40.1] },
  { id: 'f5', name: 'Food trucks, south', kind: 'food', what: 'Food trucks, as in 2025.', g: [47.6, 86.3] },
]);
export const ESS = W2([
  { id: 'e1', name: 'First aid', kind: 'aid', g: [21.6, 19.0] }, { id: 'e2', name: 'Lockers', kind: 'lock', g: [22.0, 26.6] },
  { id: 'e3', name: 'Restrooms', kind: 'wc', g: [24.2, 38.2] }, { id: 'e4', name: 'Restrooms', kind: 'wc', g: [53.1, 75.0] }, { id: 'e5', name: 'Restrooms', kind: 'wc', g: [18.0, 84.7] },
  { id: 'e6', name: 'Water', kind: 'water', g: [41.0, 54.4] }, { id: 'e7', name: 'Water', kind: 'water', g: [37.7, 85.1] }, { id: 'e8', name: 'Water', kind: 'water', g: [19.1, 54.3] },
]);
export const COPY = {
  note: 'Concept map based on the 2025 edition at Six Flags Magic Mountain. The 2027 venue and lineup are to be confirmed.',
  art: '2025 installation; 2027 artists to be confirmed', artIll: 'Illustrative position, not where it stood in 2025.', ess: 'The final services map comes with the venue.', ill: 'Illustrative position',
};
