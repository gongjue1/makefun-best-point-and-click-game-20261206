// Gull Rock: The Last Light — staged screenshots. Each scene plays the real
// game forward from a fresh world with the same clicks a player would make,
// stepped at a fixed dt, so every screenshot is a true render of the game's
// own code and the same seed always gives the same frame.
import { advanceDialogue, freshWorld, stepWorld } from './world.js';
import { scriptedHotspotClick } from './input.js';

const STEP = 1 / 60;
const MAX_STEPS = 900;

/** Step until Wren stops walking and any pending action has run. */
function settle(world) {
  for (let i = 0; i < MAX_STEPS; i += 1) {
    if (!world.wren.walking && !world.pendingAction) return;
    stepWorld(world, STEP);
  }
}

/** Click through every open dialogue line until none is left. */
function clearDialogue(world) {
  let guard = 0;
  while (world.dialogue && guard < 10) {
    advanceDialogue(world);
    guard += 1;
  }
}

function playChain(world, ids) {
  for (const id of ids) {
    // A click while a line is open advances the dialogue instead of walking,
    // so clear the open line before the next scripted click, exactly as a
    // player would. The last action's line stays open for the screenshot.
    clearDialogue(world);
    scriptedHotspotClick(world, id);
    settle(world);
  }
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * Scenes: mid (cover), talk, pour, end. Any other name is the opening frame.
 */
export function stageShot(name, world) {
  const fresh = freshWorld();
  Object.assign(world, fresh);
  if (name === 'talk') {
    playChain(world, ['lamp', 'marlow']);
    // Leave Marlow's key-giving line open: the cover of the story.
    return { screen: 'play' };
  }
  if (name === 'mid') {
    playChain(world, ['lamp', 'marlow', 'chest']);
    // One line on: Marlow's urgent "Now the lamp" line, inventory holding
    // the brass key and the oil can.
    if (world.dialogue) advanceDialogue(world);
    return { screen: 'play' };
  }
  if (name === 'pour') {
    playChain(world, ['lamp', 'marlow', 'chest', 'mantel', 'lamp']);
    return { screen: 'play' };
  }
  if (name === 'end') {
    playChain(world, ['lamp', 'marlow', 'chest', 'mantel', 'lamp', 'lamp']);
    clearDialogue(world);
    return { screen: 'play' };
  }
  // Opening frame: Wren mid-room, lamp dark, storm outside.
  world.time = 3;
  return { screen: 'play' };
}
