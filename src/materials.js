// materials.js — the movement's shared materials.
//
// One instance of each, shared by every module that builds movement
// parts, so the whole clock reads as one object. With the RoomEnvironment
// PMREM in place (t009) the metals carry their real metalness: the
// environment supplies the warm ambient reflection that used to force the
// values down to ~0.55 in a lights-only scene (LESSONS).

import * as THREE from 'three';

/** Warm brass: wheels, ring, pillars, drum. */
export const brass = new THREE.MeshStandardMaterial({
  color: 0xc9a24b,
  metalness: 0.85,
  roughness: 0.35,
});

/** Polished brass: the weight, the bob, fine bright accents. */
export const polishedBrass = new THREE.MeshStandardMaterial({
  color: 0xd8b25c,
  metalness: 1.0,
  roughness: 0.12,
});

/** Silver: the hour and minute hands and the minute hand's centre cap
 *  (t013). Brighter and cooler than the brass ring, with a lower roughness
 *  than the brass so the blades read as polished silver against it. */
export const silver = new THREE.MeshStandardMaterial({
  color: 0xe0e4ea,
  metalness: 1.0,
  roughness: 0.3,
});

/** Darkened steel: arbors, bridges, bosses, hand tubes. */
export const darkSteel = new THREE.MeshStandardMaterial({
  color: 0x43464d,
  metalness: 0.9,
  roughness: 0.45,
});

/** Near-black plate: the backplate. Lifted off pure 0x141416 (t009): at
 *  that albedo the key-lit plate and its gear shadows differ by a few
 *  levels and the shadows cannot read; this keeps the plate dark while
 *  letting the lit/shadowed contrast show. */
export const darkPlate = new THREE.MeshStandardMaterial({
  color: 0x303034,
  metalness: 0.12,
  roughness: 0.8,
});