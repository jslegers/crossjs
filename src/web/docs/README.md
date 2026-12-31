# Web component documentation

- [Component guide](GUIDE.md) — focused imports, explicit installation, optional integrations and browser boundaries.
- [API reference](API.md) — generated from public exports and source documentation; do not edit directly.
- [Examples](../examples/README.md) — maintained runnable Web API examples.
- [Compatibility notes](COMPATIBILITY.md)
- [Implementation strategy](STRATEGY.md)
- [Architecture](ARCHITECTURE.md)
- [Third-party provenance](THIRD_PARTY.md)

Browser-native implementations are preferred. Node-specific adapters remain isolated from browser entry points. Minimal implementations are documented subsets, not complete browser engines. Shared numerical data and backend-neutral compute contracts belong in `util`; browser device and graphics integration remains in `web`. See the [compute and interoperability architecture](../../../docs/COMPUTE-INTEROPERABILITY-ARCHITECTURE.md) and [performance strategy](../../../docs/PERFORMANCE.md).
