# CrossJS utility library

The `crossjs/util/*` subpaths expose standalone, side-effect-free helpers. They never install polyfills or modify globals. Modules cover arrays, functions, objects, numbers, strings, async orchestration, native-Date arithmetic and secure URL-friendly IDs, alongside the existing bytes and collection utilities.

Date helpers use local calendar operations unless named ISO/UTC; they do not implement locale token formatting or time-zone database conversion. ID generation requires cryptographically secure randomness and has no insecure random fallback.

These are independent implementations informed by public API concepts from futil-js, Lodash, date-fns, Radash and nano-id; upstream source code is not copied. See licenses/UPSTREAM.md for attribution.
