// materials.js — the movement's shared materials.
//
// One instance of each, shared by every module that builds movement
// parts, so the whole clock reads as one object. The metalness values
// are deliberately moderate: there is no environment map yet (t009 adds
// the RoomEnvironment PMREM, after which these can go up towards the
// approach's 0.85/1.0). Bare metal with metalness 1.0 and no environment
// renders near-black on this scene.

import * as THREE from 'three';

/** Warm brass: wheels, ring, pillars, drum. */
export const brass = new THREE.MeshStandardMaterial({
  color: 0xc9a24b,
  metalness: 0.55,
  roughness: 0.35,
});

/** Polished brass: the weight, the bob, fine bright accents. */
export const polishedBrass = new THREE.MeshStandardMaterial({
  color: 0xd8b25c,
  metalness: 0.6,
  roughness: 0.28,
});

/** Darkened steel: arbors, bridges, bosses, hand tubes. */
export const darkSteel = new THREE.MeshStandardMaterial({
  color: 0x43464d,
  metalness: 0.55,
  roughness: 0.5,
});

/** Near-black plate: the backplate. */
export const darkPlate = new THREE.MeshStandardMaterial({
  color: 0x141416,
  metalness: 0.12,
  roughness: 0.8,
});