// Gull Rock: The Last Light — mouse input: hover verbs, click-to-walk, and
// the rule that walking and using answer at once (click a hotspot and Wren
// walks there, then the action runs on arrival, with no waiting).
import { DIALOGUE, HOTSPOTS, INVENTORY_BAR } from './config.js';
import { advanceDialogue, actOnHotspot, freshWorld, hotspotById, walkToFloor, walkToHotspot } from './world.js';
import { playClick, playPickup } from './audio.js';

export function hotspotAt(world, x, y) {
  let best = null;
  let bestDistance = Infinity;
  for (const spot of HOTSPOTS) {
    if (spot.id === 'mantel' && world.flags.matchesTaken) continue;
    const dx = x - spot.x;
    const dy = y - spot.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance < spot.r && distance < bestDistance) {
      best = spot;
      bestDistance = distance;
    }
  }
  return best;
}

function inventorySlotAt(world, x, y) {
  if (y < INVENTORY_BAR.y + 10 || y > INVENTORY_BAR.y + 66) return null;
  const slots = Math.max(2, world.inventory.length);
  for (let i = 0; i < slots; i += 1) {
    const sx = 130 + i * 66;
    if (x >= sx && x <= sx + 56) return world.inventory[i] ?? null;
  }
  return null;
}

/** Wire a canvas to a world: hover tracking and click dispatch. */
export function attachInput(canvas, world, onReset) {
  const mouse = { x: -1, y: -1 };
  const toCanvas = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  canvas.addEventListener('mousemove', (event) => {
    const point = toCanvas(event);
    mouse.x = point.x;
    mouse.y = point.y;
    const spot = hotspotAt(world, point.x, point.y);
    world.hover = spot ? spot.id : null;
    canvas.style.cursor = spot ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    mouse.x = -1;
    mouse.y = -1;
    world.hover = null;
  });

  canvas.addEventListener('click', (event) => {
    const point = toCanvas(event);
    if (world.ending) {
      onReset(freshWorld());
      return;
    }
    if (world.dialogue) {
      advanceDialogue(world);
      playClick();
      return;
    }
    const slotItem = inventorySlotAt(world, point.x, point.y);
    if (slotItem) {
      world.selected = world.selected === slotItem.id ? null : slotItem.id;
      playClick();
      return;
    }
    if (point.y >= INVENTORY_BAR.y) return;
    const spot = hotspotAt(world, point.x, point.y);
    if (spot) {
      if (world.wren.x === hotspotById(spot.id).standX && !world.wren.walking) {
        // Already standing there: act at once instead of walking in place.
        actOnHotspot(world, spot.id);
      } else {
        walkToHotspot(world, spot);
      }
      playClick();
      return;
    }
    walkToFloor(world, point.x);
    playClick();
  });

  return mouse;
}

/** A scripted click for the staged screenshots: same path as a real click. */
export function scriptedHotspotClick(world, id) {
  const spot = hotspotById(id);
  if (!spot) return;
  walkToHotspot(world, spot);
  playPickup();
}
