// Gull Rock: The Last Light — every word spoken in the cottage. Marlow
// remembers what Wren has done: his lines are chosen from the world's flags,
// so the same click never says the same thing twice in a playthrough.
export const NARRATION = {
  lampDark: 'The lamp is dark. The oil ran dry hours ago \u2014 and the storm is already here.',
  lampOiled: 'The lamp drinks the oil, glug by glug. Now it needs a flame.',
  lampNeedsFlame: 'The lamp is oiled and ready. It needs a flame \u2014 the matches are on the mantel.',
  lampLit: 'Warm gold spills across the room. The light is back.',
  chestLocked: 'Locked. The key hangs on Marlow\u2019s belt \u2014 he never lets it out of sight.',
  chestUnlocked: 'The key turns. Inside, wrapped in oilcloth: the spare can, still heavy.',
  chestOpen: 'The chest stands open, empty now but for the smell of oil and cedar.',
  mantelMatches: 'A box of matches. Dry, thank goodness \u2014 the mantel keeps them safe.',
  mantelEmpty: 'Only dust and a cold candle on the mantel now.',
  windowStorm: 'Rain hammers the glass. Out past the rocks, the lighthouse stands dark \u2014 and the ships are coming in blind.',
  windowLit: 'Through the glass, the lighthouse beam sweeps the black water. Somewhere out there, a ship turns for home.',
};

export function narrationFor(key) {
  return NARRATION[key] ?? '';
}

/** Marlow's line for a moment, chosen by what Wren has already done. */
export function marlowLine(world, moment) {
  const f = world.flags;
  if (moment === 'beforeLamp') {
    return 'Have a look at the lamp first, Wren. A keeper fixes what he has seen with his own eyes.';
  }
  if (moment === 'giveKey') {
    return 'The oil\u2019s in the cellar chest, and the key is on my belt. Take it \u2014 my hands shake too much for locks tonight.';
  }
  if (moment === 'afterKey') {
    return 'The chest, Wren. The key fits the brass lock \u2014 left, then right, then it gives.';
  }
  if (moment === 'afterChest') {
    return 'You have the oil. Pour it slow, and mind the wick. A flooded lamp is worse than a dark one.';
  }
  if (moment === 'afterOil') {
    return 'Matches, on the mantel. Strike it on the box, not on the wall \u2014 this old house has seen enough sparks.';
  }
  if (moment === 'lit') {
    return f.done
      ? 'You did it, Wren. Sixty years I kept this light, and tonight it is yours.'
      : 'Light it, Wren. Light it and let the sea see us again.';
  }
  if (moment === 'done') {
    return 'Sit a while when the storm passes. I\u2019ll tell you about the night the light went out in \u201961 \u2014 and the ship that found us anyway.';
  }
  return 'The sea does not wait, Wren.';
}
