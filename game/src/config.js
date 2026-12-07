// Gull Rock: The Last Light — tuning, palette and hotspot geometry.
// One scene, one job: every number the rest of the game shares lives here.
export const CANVAS = { width: 1040, height: 720 };
export const FLOOR_Y = 545;
export const WALK = { speed: 250, arriveDistance: 6 };

export const PALETTE = {
  wall: '#4a3423',
  wallDark: '#3a2818',
  plank: '#5d4128',
  floor: '#6e4f30',
  floorDark: '#54391f',
  sky: '#1c2c4a',
  skyDark: '#101a30',
  sea: '#16324a',
  seaLight: '#2a4d6e',
  rain: '#9db8d6',
  wood: '#7a5230',
  woodLight: '#96683c',
  brass: '#c9973f',
  brassDark: '#8a6424',
  fire: '#e8862e',
  fireBright: '#f5b942',
  ember: '#c65a1e',
  lampGlow: '#ffd977',
  lampLit: '#ffe9a8',
  parchment: '#efe3c2',
  parchmentDark: '#d9c69a',
  ink: '#2b2118',
  wrenCoat: '#2f6f6a',
  wrenScarf: '#c0392b',
  wrenHair: '#4a2f1d',
  marlowCoat: '#33302e',
  marlowBeard: '#e8e2d4',
  hotspot: '#ffd977',
};

// Hotspots: what the player can click, where Wren stands to use it, and the
// verb the cursor shows. Geometry is in canvas pixels; standX is on the floor.
export const HOTSPOTS = [
  {
    id: 'lamp',
    label: 'the lamp',
    x: 268, y: 270, r: 70,
    standX: 300,
    verbs: { look: 'Look at the lamp', pour: 'Pour the oil', light: 'Light the lamp', admire: 'Admire the lamp' },
  },
  {
    id: 'marlow',
    label: 'Marlow',
    x: 730, y: 500, r: 60,
    standX: 645,
    verbs: { talk: 'Talk to Marlow' },
  },
  {
    id: 'chest',
    label: 'the cellar chest',
    x: 282, y: 515, r: 60,
    standX: 330,
    verbs: { look: 'Look at the chest', unlock: 'Unlock the chest', open: 'Open the chest' },
  },
  {
    id: 'mantel',
    label: 'the mantel',
    x: 890, y: 240, r: 55,
    standX: 645,
    verbs: { take: 'Take the matches' },
  },
  {
    id: 'window',
    label: 'the storm window',
    x: 470, y: 270, r: 70,
    standX: 470,
    verbs: { look: 'Watch the storm' },
  },
];

export const INVENTORY = { slotSize: 56, slotGap: 10, maxShown: 6 };
export const DIALOGUE = { x: 40, y: 548, width: 960, height: 84 };
export const INVENTORY_BAR = { x: 0, y: 644, width: 1040, height: 76 };
