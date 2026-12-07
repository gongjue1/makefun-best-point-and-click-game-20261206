// Gull Rock: The Last Light — everything the player sees, painted on one
// canvas with vector shapes and gradients. No images, no network: the art is
// code, so the screenshots are renders of the game itself.
import { CANVAS, DIALOGUE, FLOOR_Y, HOTSPOTS, INVENTORY_BAR, PALETTE } from './config.js';
import { verbFor } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

/** The current objective, in one line, from the world's flags. */
export function currentObjective(world) {
  const f = world.flags;
  if (f.done) return 'The light is back \u2014 the ships are safe.';
  if (f.lampLit) return 'The light is back.';
  if (f.lampOiled) return 'Light the lamp \u2014 the matches are on the mantel.';
  if (f.oilTaken) return 'Pour the oil into the lamp.';
  if (f.chestOpen) return 'Take the oil to the lamp.';
  if (f.keyGiven) return 'Unlock the cellar chest with the brass key.';
  if (f.lampSeen) return 'Ask Marlow about the oil.';
  return 'Something is wrong with the lamp. Have a look.';
}

function drawWallAndFloor(ctx) {
  ctx.fillStyle = PALETTE.wall;
  ctx.fillRect(0, 34, CANVAS.width, 511);
  ctx.fillStyle = PALETTE.wallDark;
  for (let y = 90; y < 545; y += 56) ctx.fillRect(0, y, CANVAS.width, 3);
  ctx.fillStyle = PALETTE.plank;
  for (let y = 62; y < 545; y += 56) ctx.fillRect(0, y, CANVAS.width, 2);
  const floorGrad = ctx.createLinearGradient(0, 545, 0, 644);
  floorGrad.addColorStop(0, PALETTE.floor);
  floorGrad.addColorStop(1, PALETTE.floorDark);
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 545, CANVAS.width, 99);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let x = 0; x < CANVAS.width; x += 130) ctx.fillRect(x, 545, 2, 99);
  // Rug under the room's middle.
  ctx.fillStyle = '#7a2f28';
  roundRect(ctx, 380, 560, 300, 34, 14);
  ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 2;
  roundRect(ctx, 390, 566, 280, 22, 10);
  ctx.stroke();
}

function drawWindowAndStorm(ctx, world, rain) {
  const wx = 380, wy = 110, ww = 260, wh = 280;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(wx, wy + wh);
  ctx.lineTo(wx, wy + 60);
  ctx.quadraticCurveTo(wx + ww / 2, wy - 50, wx + ww, wy + 60);
  ctx.lineTo(wx + ww, wy + wh);
  ctx.closePath();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, wy, 0, wy + wh);
  sky.addColorStop(0, PALETTE.skyDark);
  sky.addColorStop(1, PALETTE.sky);
  ctx.fillStyle = sky;
  ctx.fillRect(wx, wy - 50, ww, wh + 50);
  // Moonlit clouds.
  ctx.fillStyle = 'rgba(160,180,210,0.16)';
  ctx.beginPath(); ctx.ellipse(wx + 70, wy + 40, 90, 22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(wx + 190, wy + 90, 110, 24, 0, 0, Math.PI * 2); ctx.fill();
  // Sea.
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(wx, wy + 210, ww, 90);
  ctx.strokeStyle = PALETTE.seaLight;
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i += 1) {
    const yy = wy + 226 + i * 18;
    ctx.beginPath();
    ctx.moveTo(wx + 8, yy);
    ctx.quadraticCurveTo(wx + 70, yy - 8, wx + 130, yy);
    ctx.quadraticCurveTo(wx + 190, yy + 8, wx + 252, yy - 4);
    ctx.stroke();
  }
  // Rocks and the lighthouse: the scene's focal point.
  ctx.fillStyle = '#0b1526';
  ctx.beginPath();
  ctx.moveTo(wx + 150, wy + 300);
  ctx.lineTo(wx + 175, wy + 210);
  ctx.lineTo(wx + 235, wy + 210);
  ctx.lineTo(wx + 252, wy + 300);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#131f36';
  ctx.beginPath();
  ctx.moveTo(wx + 196, wy + 214);
  ctx.lineTo(wx + 201, wy + 130);
  ctx.lineTo(wx + 213, wy + 130);
  ctx.lineTo(wx + 218, wy + 214);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d2c4a';
  ctx.fillRect(wx + 199, wy + 118, 16, 14);
  // The lighthouse lamp: dark until Wren lights it.
  if (world.flags.lampLit) {
    ctx.fillStyle = PALETTE.lampLit;
    ctx.beginPath(); ctx.arc(wx + 207, wy + 125, 7, 0, Math.PI * 2); ctx.fill();
    const beamAngle = -0.5 + 0.35 * Math.sin(world.time * 0.7);
    ctx.save();
    ctx.translate(wx + 207, wy + 125);
    ctx.rotate(beamAngle);
    const beam = ctx.createLinearGradient(0, 0, 260, 0);
    beam.addColorStop(0, 'rgba(255,233,168,0.55)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(260, -34);
    ctx.lineTo(260, 34);
    ctx.lineTo(0, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = '#05080f';
    ctx.beginPath(); ctx.arc(wx + 207, wy + 125, 6, 0, Math.PI * 2); ctx.fill();
  }
  // Rain, streaking past the glass.
  ctx.strokeStyle = 'rgba(157,184,214,0.55)';
  ctx.lineWidth = 1.5;
  for (const drop of rain) {
    const t = (world.time * drop.speed + drop.y) % 320;
    const x = wx + 10 + ((drop.x + t * 0.12) % 240);
    const y = wy - 20 + t;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y + drop.len);
    ctx.stroke();
  }
  ctx.restore();
  // Window frame and mullions.
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(wx, wy + wh);
  ctx.lineTo(wx, wy + 60);
  ctx.quadraticCurveTo(wx + ww / 2, wy - 50, wx + ww, wy + 60);
  ctx.lineTo(wx + ww, wy + wh);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(wx + ww / 2, wy + 10);
  ctx.lineTo(wx + ww / 2, wy + wh);
  ctx.moveTo(wx, wy + 200);
  ctx.lineTo(wx + ww, wy + 200);
  ctx.stroke();
}

function drawFireplace(ctx, world) {
  const fx = 800, fy = 280;
  ctx.fillStyle = '#5c5a55';
  roundRect(ctx, fx, fy, 180, 265, 8);
  ctx.fill();
  ctx.fillStyle = '#3a3835';
  roundRect(ctx, fx + 14, fy + 120, 152, 130, 6);
  ctx.fill();
  // Fire: embers and a flickering flame, brighter once the lamp is lit.
  const flicker = 0.75 + 0.25 * Math.sin(world.time * 9) * Math.sin(world.time * 5.3);
  const flameH = 62 * flicker * (world.flags.lampLit ? 1.15 : 1);
  const fire = ctx.createRadialGradient(fx + 90, fy + 210, 6, fx + 90, fy + 210, 70);
  fire.addColorStop(0, PALETTE.fireBright);
  fire.addColorStop(0.55, PALETTE.fire);
  fire.addColorStop(1, 'rgba(198,90,30,0)');
  ctx.fillStyle = fire;
  ctx.beginPath();
  ctx.moveTo(fx + 52, fy + 236);
  ctx.quadraticCurveTo(fx + 60, fy + 236 - flameH, fx + 90, fy + 226 - flameH);
  ctx.quadraticCurveTo(fx + 120, fy + 236 - flameH, fx + 128, fy + 236);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.ember;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.arc(fx + 48 + i * 20, fy + 240, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Mantel shelf above the fire, with a candle and the matches box.
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(fx - 8, fy - 14, 196, 16);
  ctx.fillStyle = '#e8e2d4';
  ctx.fillRect(fx + 30, fy - 52, 14, 38);
  ctx.fillStyle = PALETTE.fireBright;
  ctx.beginPath(); ctx.arc(fx + 37, fy - 56, 4, 0, Math.PI * 2); ctx.fill();
  if (!world.flags.matchesTaken) {
    ctx.fillStyle = '#a33327';
    roundRect(ctx, fx + 108, fy - 46, 44, 30, 3);
    ctx.fill();
    ctx.fillStyle = '#efe3c2';
    ctx.fillRect(fx + 112, fy - 42, 36, 10);
  }
  // Framed chart on the wall.
  ctx.fillStyle = PALETTE.parchmentDark;
  ctx.fillRect(700, 130, 44, 58);
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 4;
  ctx.strokeRect(700, 130, 44, 58);
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(706, 178); ctx.lineTo(738, 140);
  ctx.moveTo(706, 150); ctx.lineTo(738, 172);
  ctx.stroke();
}

function drawHangingLamp(ctx, world) {
  const lx = 268, ly = 240;
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(lx, 96);
  ctx.lineTo(lx, ly - 46);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(lx, ly - 44, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(200,220,235,0.35)';
  roundRect(ctx, lx - 26, ly - 34, 52, 66, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  roundRect(ctx, lx - 26, ly - 34, 52, 66, 12);
  ctx.stroke();
  if (world.flags.lampLit) {
    const glow = ctx.createRadialGradient(lx, ly, 8, lx, ly, 150);
    glow.addColorStop(0, 'rgba(255,233,168,0.75)');
    glow.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(lx, ly, 150, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.lampLit;
    ctx.beginPath(); ctx.ellipse(lx, ly - 4, 12, 20, 0, 0, Math.PI * 2); ctx.fill();
  } else if (world.flags.lampOiled) {
    ctx.fillStyle = 'rgba(255,217,119,0.35)';
    ctx.beginPath(); ctx.ellipse(lx, ly - 4, 10, 16, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#1a2027';
    ctx.beginPath(); ctx.ellipse(lx, ly - 4, 9, 15, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(lx - 30, ly + 32, 60, 6);
}

function drawDeskAndChest(ctx, world) {
  // Desk with papers and an inkwell, left of the window.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(70, 440, 150, 14);
  ctx.fillRect(78, 454, 10, 91);
  ctx.fillRect(202, 454, 10, 91);
  ctx.fillStyle = PALETTE.parchment;
  ctx.save();
  ctx.translate(120, 428);
  ctx.rotate(-0.06);
  ctx.fillRect(0, 0, 64, 12);
  ctx.restore();
  ctx.fillStyle = '#20242c';
  ctx.beginPath(); ctx.arc(190, 432, 9, 0, Math.PI * 2); ctx.fill();
  // The cellar chest, brass-banded, bottom left.
  const cx = 230, cy = 467;
  ctx.fillStyle = PALETTE.woodLight;
  roundRect(ctx, cx, cy, 104, 78, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(cx, cy + 26, 104, 8);
  ctx.fillRect(cx + 14, cy, 10, 78);
  ctx.fillRect(cx + 80, cy, 10, 78);
  if (world.flags.chestOpen) {
    ctx.fillStyle = '#241708';
    roundRect(ctx, cx + 8, cy + 8, 88, 26, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.wood;
    ctx.save();
    ctx.translate(cx + 52, cy + 6);
    ctx.rotate(-0.5);
    ctx.fillRect(-52, -26, 104, 24);
    ctx.restore();
  } else {
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath(); ctx.arc(cx + 52, cy + 30, 9, 0, Math.PI * 2); ctx.fill();
  }
  // Rope coil by the chest.
  ctx.strokeStyle = '#b99a68';
  ctx.lineWidth = 5;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath(); ctx.arc(362, 528, 20 - i * 5, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawWren(ctx, world) {
  const w = world.wren;
  const bobY = w.walking ? Math.abs(Math.sin(w.bob)) * -3 : 0;
  const x = w.x;
  const feetY = FLOOR_Y + bobY;
  const legSwing = w.walking ? Math.sin(w.bob) * 7 : 0;
  ctx.save();
  ctx.translate(x, feetY);
  // Legs.
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -26); ctx.lineTo(-4 + legSwing, 0);
  ctx.moveTo(4, -26); ctx.lineTo(4 - legSwing, 0);
  ctx.stroke();
  // Coat: a teal bell, readable by silhouette.
  ctx.fillStyle = PALETTE.wrenCoat;
  ctx.beginPath();
  ctx.moveTo(-13, -30);
  ctx.quadraticCurveTo(-16, -58, -8, -62);
  ctx.lineTo(8, -62);
  ctx.quadraticCurveTo(16, -58, 13, -30);
  ctx.closePath();
  ctx.fill();
  // Belt.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(-13, -34, 26, 4);
  // Arms.
  ctx.strokeStyle = PALETTE.wrenCoat;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-9, -56); ctx.lineTo(-16, -34);
  ctx.moveTo(9, -56); ctx.lineTo(16, -34);
  ctx.stroke();
  // Head, hair bun, and the red scarf that marks Wren at a glance.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(0, -72, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.wrenHair;
  ctx.beginPath(); ctx.arc(0, -76, 11, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.arc(-w.facing * 8, -84, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.wrenScarf;
  ctx.fillRect(-12, -64, 24, 6);
  ctx.beginPath();
  ctx.moveTo(-w.facing * 10, -60);
  ctx.lineTo(-w.facing * 26, -52 + Math.sin(world.time * 3 + x) * 2);
  ctx.lineTo(-w.facing * 10, -56);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMarlow(ctx, world) {
  const x = 730;
  const feetY = FLOOR_Y;
  const sway = Math.sin(world.time * 1.1) * 1.5;
  ctx.save();
  ctx.translate(x + sway, feetY);
  // Cane.
  ctx.strokeStyle = '#6e4f30';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(26, -96); ctx.lineTo(30, 0);
  ctx.stroke();
  // Long dark coat, hunched shoulders.
  ctx.fillStyle = PALETTE.marlowCoat;
  ctx.beginPath();
  ctx.moveTo(-20, -6);
  ctx.quadraticCurveTo(-24, -84, -12, -96);
  ctx.lineTo(10, -96);
  ctx.quadraticCurveTo(24, -84, 20, -6);
  ctx.closePath();
  ctx.fill();
  // White beard and cap.
  ctx.fillStyle = PALETTE.marlowBeard;
  ctx.beginPath();
  ctx.moveTo(-9, -104);
  ctx.lineTo(9, -104);
  ctx.lineTo(4, -82);
  ctx.lineTo(-4, -82);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(0, -108, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2f28';
  ctx.beginPath(); ctx.arc(0, -114, 11, Math.PI, 0); ctx.fill();
  ctx.fillRect(-12, -116, 24, 5);
  // Eyes, watching Wren.
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath(); ctx.arc(-4, -109, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(4, -109, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawHotspotMarkers(ctx, world, mouse) {
  const pulse = 0.6 + 0.4 * Math.sin(world.time * 3);
  for (const spot of HOTSPOTS) {
    if (spot.id === 'mantel' && world.flags.matchesTaken) continue;
    const hovered = world.hover === spot.id;
    ctx.save();
    ctx.globalAlpha = hovered ? 1 : 0.55 + 0.3 * pulse;
    ctx.strokeStyle = PALETTE.hotspot;
    ctx.lineWidth = hovered ? 3 : 2;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, hovered ? 16 : 11 + 3 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.hotspot;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (hovered) {
      const verb = verbFor(world, spot);
      ctx.font = 'bold 15px Georgia, serif';
      const w = ctx.measureText(verb).width;
      const tx = Math.max(8, Math.min(CANVAS.width - w - 28, (mouse?.x ?? spot.x) + 14));
      const ty = Math.max(48, (mouse?.y ?? spot.y) - 18);
      ctx.fillStyle = 'rgba(20,14,8,0.88)';
      roundRect(ctx, tx, ty - 20, w + 20, 28, 8);
      ctx.fill();
      ctx.fillStyle = PALETTE.lampGlow;
      ctx.fillText(verb, tx + 10, ty);
    }
  }
}

function drawItemIcon(ctx, item, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (item.id === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-8, -6, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(16, -6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, -6); ctx.lineTo(12, 2); ctx.moveTo(16, -6); ctx.lineTo(16, 4); ctx.stroke();
  } else if (item.id === 'oil') {
    ctx.fillStyle = '#7a5230';
    roundRect(ctx, -12, -10, 24, 22, 4);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(10, -6); ctx.lineTo(18, -14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-8, -10); ctx.lineTo(-4, -16); ctx.lineTo(4, -16); ctx.lineTo(8, -10); ctx.stroke();
    ctx.fillStyle = PALETTE.lampGlow;
    ctx.fillRect(-8, 2, 16, 4);
  } else if (item.id === 'matches') {
    ctx.fillStyle = '#a33327';
    roundRect(ctx, -14, -10, 28, 20, 3);
    ctx.fill();
    ctx.fillStyle = '#efe3c2';
    ctx.fillRect(-11, -7, 22, 7);
    ctx.strokeStyle = '#efe3c2';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-8, 6); ctx.lineTo(-8, 12); ctx.moveTo(0, 6); ctx.lineTo(0, 12); ctx.moveTo(8, 6); ctx.lineTo(8, 12); ctx.stroke();
  }
  ctx.restore();
}

function drawInventoryBar(ctx, world) {
  const bar = INVENTORY_BAR;
  ctx.fillStyle = 'rgba(16,10,6,0.92)';
  ctx.fillRect(bar.x, bar.y, bar.width, bar.height);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(bar.x, bar.y, bar.width, 2);
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillStyle = PALETTE.parchmentDark;
  ctx.fillText('INVENTORY', 24, bar.y + 30);
  const slots = Math.max(2, world.inventory.length);
  for (let i = 0; i < slots; i += 1) {
    const x = 130 + i * 66;
    const y = bar.y + 10;
    const item = world.inventory[i];
    ctx.fillStyle = world.selected === item?.id ? 'rgba(255,217,119,0.25)' : 'rgba(239,227,194,0.08)';
    roundRect(ctx, x, y, 56, 56, 8);
    ctx.fill();
    ctx.strokeStyle = world.selected === item?.id ? PALETTE.hotspot : 'rgba(239,227,194,0.35)';
    ctx.lineWidth = world.selected === item?.id ? 2.5 : 1.5;
    roundRect(ctx, x, y, 56, 56, 8);
    ctx.stroke();
    if (item) drawItemIcon(ctx, item, x + 28, y + 30);
  }
  const selected = world.inventory.find((item) => item.id === world.selected);
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = PALETTE.parchment;
  const blurb = selected
    ? `${selected.name} \u2014 ${selected.blurb}`
    : world.inventory.length === 0
      ? 'Empty pockets. The cottage holds what you need \u2014 look around.'
      : 'Click an object to hold it up; click the lamp to use what fits.';
  ctx.fillText(blurb, 130 + slots * 66 + 12, bar.y + 42);
}

function drawDialogueBar(ctx, world) {
  if (!world.dialogue) return;
  const d = DIALOGUE;
  ctx.fillStyle = 'rgba(20,14,8,0.82)';
  roundRect(ctx, d.x, d.y, d.width, d.height, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  roundRect(ctx, d.x, d.y, d.width, d.height, 12);
  ctx.stroke();
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.fillText(world.dialogue.speaker.toUpperCase(), d.x + 20, d.y + 26);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = PALETTE.parchment;
  const lines = wrapText(ctx, world.dialogue.text, d.width - 40);
  lines.slice(0, 2).forEach((line, i) => ctx.fillText(line, d.x + 20, d.y + 52 + i * 20));
  if (world.dialogue.more && world.dialogue.more.length > 0) {
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = PALETTE.parchmentDark;
    ctx.fillText('\u25b8 click to continue', d.x + d.width - 150, d.y + 26);
  }
}

function drawTitleBar(ctx, world) {
  ctx.fillStyle = 'rgba(16,10,6,0.92)';
  ctx.fillRect(0, 0, CANVAS.width, 34);
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.fillText('GULL ROCK \u00b7 THE LAST LIGHT', 20, 23);
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillStyle = PALETTE.parchmentDark;
  const objective = currentObjective(world);
  const w = ctx.measureText(objective).width;
  ctx.fillText(objective, CANVAS.width - w - 20, 23);
}

function drawEnding(ctx, world) {
  if (!world.ending) return;
  ctx.fillStyle = 'rgba(8,6,4,0.55)';
  ctx.fillRect(0, 34, CANVAS.width, 610);
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillStyle = PALETTE.lampLit;
  ctx.fillText('THE LIGHT IS BACK', CANVAS.width / 2, 300);
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillText('The ships will find their way home.', CANVAS.width / 2, 336);
  const minutes = Math.floor(world.time / 60);
  const seconds = Math.floor(world.time % 60);
  ctx.font = '16px Georgia, serif';
  ctx.fillText(
    `Finished in ${minutes}:${String(seconds).padStart(2, '0')}  \u00b7  ${world.steps} steps  \u00b7  Marlow remembers this night.`,
    CANVAS.width / 2, 372,
  );
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillStyle = PALETTE.hotspot;
  ctx.fillText('Click anywhere to play again', CANVAS.width / 2, 414);
  ctx.textAlign = 'left';
}

/** Paint one frame of the game. */
export function drawGame(ctx, world, rain, mouse) {
  ctx.clearRect(0, 0, CANVAS.width, CANVAS.height);
  drawWallAndFloor(ctx);
  drawWindowAndStorm(ctx, world, rain);
  drawFireplace(ctx, world);
  drawHangingLamp(ctx, world);
  drawDeskAndChest(ctx, world);
  // Marlow stands behind Wren when Wren walks past him.
  if (world.wren.x < 730) {
    drawMarlow(ctx, world);
    drawWren(ctx, world);
  } else {
    drawWren(ctx, world);
    drawMarlow(ctx, world);
  }
  drawHotspotMarkers(ctx, world, mouse);
  drawTitleBar(ctx, world);
  drawDialogueBar(ctx, world);
  drawInventoryBar(ctx, world);
  drawEnding(ctx, world);
}
