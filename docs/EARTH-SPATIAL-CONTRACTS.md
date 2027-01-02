# Earth Spatial contract draft

**Status:** Draft for implementation-led refinement · 2027-01-02

Spatial operations cover bounds filtering, exact geometry relationships, distance queries and spatial indexes. Broad-phase candidate generation is distinct from exact predicates.

## Coordinate-space consistency

Every index has one CRS. Inserted geometry and bounds and all queries must be semantically compatible with it. No implicit transformation occurs. Bounds are conservative: they may include extra space but must not exclude any point of the represented geometry. Wrapped axes retain the geometry bounds semantics.

## Query semantics

Bounds queries test an explicit bounds relation. Geometry queries name a topological relation and declare broad-phase or exact precision. Broad-phase may return false positives but must not return false negatives. Exact queries evaluate the requested predicate. Nearest queries require an explicit measurement model, return nondecreasing measured distance and use deterministic tie-breaking.

## Index lifecycle and consistency

The initial strategies are dynamic and packed-static. Strategy is observable; packed-static mutation is rejected in this draft. Mutations are atomic and increment the version exactly once when state changes. A failed mutation leaves state and version unchanged. A query observes one immutable snapshot version, reported in its result.

Result ordering defaults to stable item-ID order; insertion order is explicit. Limits report truncation and cannot imply completeness. IDs are unique: duplicate insertion fails unless replacement is explicitly requested; updating an unknown ID fails. Removing an unknown ID returns false without changing the version.

## Cancellation and acceptance tests

Synchronous queries return a complete snapshot result or throw. Asynchronous queries accept AbortSignal and reject on cancellation. A limited result is truncated and incomplete.

Acceptance tests cover CRS mismatch, conservative bounds, broad-phase no-false-negative behaviour, exact predicate agreement, nearest ordering and ties, atomic/versioned mutations, snapshot provenance, duplicate IDs, truncation, cancellation and ordering independent of tree traversal.

## Deliberately deferred

Distributed/sharded indexes, concurrent writer transactions, temporal indexes, GPU-resident structures, approximate nearest-neighbour guarantees, serialization and cross-process snapshots require separate contracts.
