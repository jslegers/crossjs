import type { EarthAdapterCapability, EarthEcosystemAdapterProfileSet } from './ecosystem-adapter-profiles.js';

declare const profileSet: EarthEcosystemAdapterProfileSet;
const ecosystemCount: number = profileSet.profiles.length;
const sharedMappingCount: number = profileSet.sharedMappings.length;
const threeDTiles = profileSet.sharedMappings.find(mapping => mapping.id === 'EARTH-SHARED-3DTILES-001');
const plannedCases: readonly string[] = threeDTiles?.conformancePlan.map(item => item.id) ?? [];
const cesium = profileSet.profiles.find(profile => profile.ecosystem === 'cesiumjs');
const cleanRoomOnly = profileSet.profiles
  .filter(profile => profile.implementationPolicy === 'clean-room-public-api-only');
const capabilities: readonly EarthAdapterCapability[] =
  profileSet.profiles.flatMap(profile => profile.mappings.map(mapping => mapping.capability));
// @ts-expect-error an unrecognized ecosystem must not enter the profile contract
const invalidEcosystem: EarthEcosystemAdapterProfileSet['profiles'][number]['ecosystem'] = 'luciad-cpp';
void [ecosystemCount, sharedMappingCount, threeDTiles, plannedCases, cesium, cleanRoomOnly, capabilities, invalidEcosystem];
