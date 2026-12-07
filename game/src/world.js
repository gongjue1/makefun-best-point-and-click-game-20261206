// Gull Rock: The Last Light — the world: its state, its flags and the rules
// of the one puzzle chain. Nothing here draws anything; it only decides what
// happens when Wren walks somewhere and uses something.
import { FLOOR_Y, HOTSPOTS, WALK } from './config.js';
import { marlowLine, narrationFor } from './dialogue.js';

export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'Heavy, warm from Marlow\u2019s belt. It fits the cellar chest.' },
  oil: { id: 'oil', name: 'Oil Can', blurb: 'Lamp oil, sloshing. Enough for one long night.' },
  matches: { id: 'matches', name: 'Matches', blurb: 'A box of matches from the mantel. Dry, thank goodness.' },
};

/** A fresh world: Wren mid-room, Marlow by the fire, the lamp dark. */
export function freshWorld() {
  return {
    time: 0,
    steps: 0,
    wren: { x: 520, y: FLOOR_Y, targetX: 520, facing: -1, walking: false, bob: 0 },
    pendingAction: null,
    hover: null,
    flags: {
      lampSeen: false,
      keyGiven: false,
      chestOpen: false,
      oilTaken: false,
      matchesTaken: false,
      lampOiled: false,
      lampLit: false,
      done: false,
    },
    inventory: [],
    selected: null,
    dialogue: null,
    ending: null,
    startedAt: 0,
  };
}

export function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id) ?? null;
}

export function hasItem(world, id) {
  return world.inventory.some((item) => item.id === id);
}

function takeItem(world, id) {
  if (!hasItem(world, id)) world.inventory.push(ITEMS[id]);
}

function say(world, speaker, text, more = null) {
  world.dialogue = { speaker, text, more };
}

export function advanceDialogue(world) {
  if (!world.dialogue) return false;
  if (world.dialogue.more && world.dialogue.more.length > 0) {
    const next = world.dialogue.more.shift();
    world.dialogue = { speaker: next.speaker, text: next.text, more: world.dialogue.more };
    return true;
  }
  world.dialogue = null;
  return false;
}

/** The verb the cursor shows for a hotspot in the world's current state. */
export function verbFor(world, hotspot) {
  const f = world.flags;
  if (hotspot.id === 'lamp') {
    if (f.lampLit) return hotspot.verbs.admire;
    if (f.lampOiled) return hotspot.verbs.light;
    if (hasItem(world, 'oil')) return hotspot.verbs.pour;
    return hotspot.verbs.look;
  }
  if (hotspot.id === 'marlow') return hotspot.verbs.talk;
  if (hotspot.id === 'chest') {
    if (f.chestOpen) return hotspot.verbs.open;
    if (hasItem(world, 'key')) return hotspot.verbs.unlock;
    return hotspot.verbs.look;
  }
  if (hotspot.id === 'mantel') return hotspot.verbs.take;
  return hotspot.verbs.look;
}

/** Walk Wren to a hotspot, then run its action on arrival. */
export function walkToHotspot(world, hotspot) {
  world.wren.targetX = hotspot.standX;
  world.wren.walking = true;
  world.pendingAction = { kind: 'hotspot', id: hotspot.id };
  world.steps += 1;
}

/** Walk Wren to a bare floor point. */
export function walkToFloor(world, x) {
  world.wren.targetX = Math.max(90, Math.min(970, x));
  world.wren.walking = true;
  world.pendingAction = null;
  world.steps += 1;
}

function stepWalk(world, dt) {
  const wren = world.wren;
  if (!wren.walking) return;
  const speed = WALK.speed;
  const dx = wren.targetX - wren.x;
  const step = speed * dt;
  if (Math.abs(dx) <= Math.max(step, 6)) {
    wren.x = wren.targetX;
    wren.walking = false;
    wren.bob = 0;
    if (world.pendingAction) {
      const action = world.pendingAction;
      world.pendingAction = null;
      runHotspotAction(world, action.id);
    }
    return;
  }
  wren.facing = dx > 0 ? 1 : -1;
  wren.x += Math.sign(dx) * step;
  wren.bob += dt * 11;
}

/** Advance the world by dt seconds: walking, and the clock. */
export function stepWorld(world, dt) {
  world.time += dt;
  stepWalk(world, dt);
}

// ---- the puzzle: what each hotspot does when Wren arrives ----

function useLamp(world) {
  const f = world.flags;
  if (f.lampLit) {
    say(world, 'Wren', narrationFor('lampLit'));
    return;
  }
  if (f.lampOiled) {
    if (!hasItem(world, 'matches')) {
      say(world, 'Wren', narrationFor('lampNeedsFlame'));
      return;
    }
    f.lampLit = true;
    f.done = true;
    world.ending = { at: world.time };
    say(world, 'Marlow', marlowLine(world, 'lit'), [
      { speaker: 'Wren', text: 'The light is back. The ships will find their way home.' },
    ]);
    return;
  }
  if (hasItem(world, 'oil')) {
    f.lampOiled = true;
    world.inventory = world.inventory.filter((item) => item.id !== 'oil');
    say(world, 'Wren', narrationFor('lampOiled'));
    return;
  }
  f.lampSeen = true;
  say(world, 'Wren', narrationFor('lampDark'));
}

function talkToMarlow(world) {
  const f = world.flags;
  if (f.done) {
    say(world, 'Marlow', marlowLine(world, 'done'));
    return;
  }
  if (f.lampLit) {
    say(world, 'Marlow', marlowLine(world, 'lit'));
    return;
  }
  if (!f.lampSeen) {
    say(world, 'Marlow', marlowLine(world, 'beforeLamp'));
    return;
  }
  if (!f.keyGiven) {
    f.keyGiven = true;
    takeItem(world, 'key');
    say(world, 'Marlow', marlowLine(world, 'giveKey'), [
      { speaker: 'Wren', text: 'The cellar chest. I\u2019ll be quick.' },
      { speaker: 'Marlow', text: 'Quick and steady, Wren. The sea does not wait, but it rewards the steady.' },
    ]);
    return;
  }
  if (!f.chestOpen) {
    say(world, 'Marlow', marlowLine(world, 'afterKey'));
    return;
  }
  if (!f.lampOiled) {
    say(world, 'Marlow', marlowLine(world, 'afterChest'));
    return;
  }
  say(world, 'Marlow', marlowLine(world, 'afterOil'));
}

function useChest(world) {
  const f = world.flags;
  if (f.chestOpen) {
    say(world, 'Wren', narrationFor('chestOpen'));
    return;
  }
  if (!hasItem(world, 'key')) {
    say(world, 'Wren', narrationFor('chestLocked'));
    return;
  }
  f.chestOpen = true;
  f.oilTaken = true;
  takeItem(world, 'oil');
  say(world, 'Wren', narrationFor('chestUnlocked'), [
    { speaker: 'Marlow', text: 'There it is. Now the lamp, Wren \u2014 quickly!' },
  ]);
}

function useMantel(world) {
  const f = world.flags;
  if (f.matchesTaken) {
    say(world, 'Wren', narrationFor('mantelEmpty'));
    return;
  }
  f.matchesTaken = true;
  takeItem(world, 'matches');
  say(world, 'Wren', narrationFor('mantelMatches'));
}

function useWindow(world) {
  say(world, 'Wren', narrationFor(world.flags.lampLit ? 'windowLit' : 'windowStorm'));
}

function runHotspotAction(world, id) {
  if (id === 'lamp') useLamp(world);
  else if (id === 'marlow') talkToMarlow(world);
  else if (id === 'chest') useChest(world);
  else if (id === 'mantel') useMantel(world);
  else if (id === 'window') useWindow(world);
}

/** Run a hotspot's action at once (Wren is already standing there). */
export function actOnHotspot(world, id) {
  world.steps += 1;
  runHotspotAction(world, id);
}
