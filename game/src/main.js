// Gull Rock: The Last Light — bootstrap and game loop. In normal play the
// loop runs on requestAnimationFrame; with ?shot=<name> the game stages one
// deterministic scene and draws it once, for the screenshots.
import { CANVAS } from './config.js';
import { makeRain } from './random.js';
import { drawGame } from './render.js';
import { freshWorld, stepWorld } from './world.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seed = Number.parseInt(params.get('seed') ?? '1', 10) || 1;
const shot = params.get('shot');

const canvas = document.getElementById('game');
canvas.width = CANVAS.width;
canvas.height = CANVAS.height;
const ctx = canvas.getContext('2d');

const rain = makeRain(seed);
let world = freshWorld();

if (shot) {
  stageShot(shot, world);
  drawGame(ctx, world, rain, { x: -1, y: -1 });
} else {
  const mouse = attachInput(canvas, world, () => {
    // Reset in place: the input handlers hold this same world object.
    Object.assign(world, freshWorld());
  });
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    stepWorld(world, dt);
    drawGame(ctx, world, rain, mouse);
    requestAnimationFrame(frame);
  };
  // The opening line: Wren arrives as the storm peaks.
  world.dialogue = {
    speaker: 'Wren',
    text: 'The lamp is dark, the storm is here, and the ships are coming in blind. Marlow will know what to do \u2014 he always does.',
    more: null,
  };
  requestAnimationFrame(frame);
}

// State for the screenshot harness and for playtests to inspect.
window.__gullrock = {
  world: () => world,
  reset: () => {
    Object.assign(world, freshWorld());
  },
};
