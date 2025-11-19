import { ArchivistTraits, ArchivistStats } from "../types";

/**
 * Calculate base stats from Archivist traits
 * Based on GAME_DESIGN.md section 3.2
 */
export function calculateStats(traits: ArchivistTraits): ArchivistStats {
  // Start with baseline
  let focus = 8;
  let resolve = 8;
  let glitchControl = 8;
  let linkCapacity = 2;

  // Apply Order bonuses
  switch (traits.order) {
    case "Chronists":
      focus += 3;
      glitchControl += 1;
      break;
    case "Glitchweavers":
      glitchControl += 3;
      focus += 1;
      break;
    case "Scribes of Echo":
      focus += 2;
      linkCapacity += 1;
      break;
    case "Null Wardens":
      resolve += 3;
      glitchControl += 1;
      break;
    case "Prism Keepers":
      focus += 1;
      resolve += 1;
      glitchControl += 1;
      break;
  }

  // Apply Role tweaks
  switch (traits.role) {
    case "Indexer":
      focus += 1;
      break;
    case "Redactor":
      resolve += 1;
      break;
    case "Restorer":
      resolve += 1;
      glitchControl += 1;
      break;
    case "Cartographer":
      focus += 1;
      linkCapacity += 1;
      break;
    case "Listener":
      resolve += 2;
      break;
  }

  // Apply Origin Layer flavor bonuses
  if (traits.origin_layer.includes("Layer 1: Civic Grid")) {
    focus += 1;
  } else if (traits.origin_layer.includes("Layer 2: Dream Circuit")) {
    glitchControl += 1;
  } else if (traits.origin_layer.includes("Layer 3: Walled Garden")) {
    resolve += 1;
  } else if (traits.origin_layer.includes("Layer 4: Lost Channel")) {
    focus += 1;
    glitchControl += 1;
    // Cap all stats at 18 for Layer 4
    focus = Math.min(focus, 18);
    resolve = Math.min(resolve, 18);
    glitchControl = Math.min(glitchControl, 18);
  }

  // Clamp results
  focus = Math.max(6, Math.min(18, focus));
  resolve = Math.max(6, Math.min(18, resolve));
  glitchControl = Math.max(6, Math.min(18, glitchControl));
  linkCapacity = Math.max(1, Math.min(4, linkCapacity));

  return {
    focus,
    resolve,
    glitch_control: glitchControl,
    link_capacity: linkCapacity,
  };
}

