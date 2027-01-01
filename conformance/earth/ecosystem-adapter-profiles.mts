import type { EarthEcosystemAdapterProfileSet } from './ecosystem-adapter-profiles.js';
import profiles from './ecosystem-adapter-profiles.json' with { type: 'json' };

// JSON profile data is validated against the neutral profile schema by the
// repository's JSON schema/type checks; this fixture checks the public shape.
declare const profileSet: EarthEcosystemAdapterProfileSet;
const ecosystemCount: number = profileSet.profiles.length;
const cesium = profileSet.profiles.find(profile => profile.ecosystem === 'cesiumjs');
const cleanRoomOnly = profileSet.profiles
  .filter(profile => profile.implementationPolicy === 'clean-room-public-api-only');
void [profiles, ecosystemCount, cesium, cleanRoomOnly];
