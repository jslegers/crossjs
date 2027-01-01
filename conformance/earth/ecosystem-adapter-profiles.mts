import type { EarthAdapterCapability, EarthEcosystemAdapterProfileSet } from './ecosystem-adapter-profiles.js';

declare const profileSet: EarthEcosystemAdapterProfileSet;
const ecosystemCount: number = profileSet.profiles.length;
const cesium = profileSet.profiles.find(profile => profile.ecosystem === 'cesiumjs');
const cleanRoomOnly = profileSet.profiles
  .filter(profile => profile.implementationPolicy === 'clean-room-public-api-only');
const capabilities: readonly EarthAdapterCapability[] =
  profileSet.profiles.flatMap(profile => profile.mappings.map(mapping => mapping.capability));
// @ts-expect-error an unrecognized ecosystem must not enter the profile contract
const invalidEcosystem: EarthEcosystemAdapterProfileSet['profiles'][number]['ecosystem'] = 'luciad-cpp';
void [ecosystemCount, cesium, cleanRoomOnly, capabilities, invalidEcosystem];
