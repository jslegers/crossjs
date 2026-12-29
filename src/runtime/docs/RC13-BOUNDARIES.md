# RC13 runtime boundary work

RC13 advances the optional runtime layer while leaving the core polyfill entry unchanged.

## VirtualFS

The runtime adds symbolic links (`symlinkSync`, `readlinkSync`, `lstatSync`, `realpathSync`), hard-link aliases (`linkSync`), basic mode metadata and `accessSync` permission checks, mount registration (`mount`, `mounts`), and version-2 snapshots that preserve links, modes and hard-link groups. CommonJS and ESM implementations are kept in parity.

This remains a virtual, in-memory filesystem. Permission checks are simulated metadata checks, not OS credentials or a security boundary. Mount backends must provide compatible filesystem methods; not every operation is transparently forwarded to a mount. Windows path semantics, inode/device behavior, advisory locks, ACLs, ownership enforcement, full descriptor flag parsing, atomicity and complete Node `fs` callback/promise signatures remain outside this release.

## npm installation

The installer now has a broader semver range evaluator (exact, caret, tilde, comparator sets, wildcards, OR ranges and simple hyphen ranges), peer dependency validation, and writes a lockfile-shaped manifest after installation. Tarball SRI verification remains mandatory and HTTPS remains required.

The resolver is not yet a full npm Arborist implementation: peer placement/auto-install, overrides, workspace/protocol dependencies, shrinkwrap interoperability, complete prerelease edge cases, registry signature/key rotation verification and every npm tar/PAX extension are not claimed. The generated lock metadata is an audit/reproducibility aid, not guaranteed npm CLI lockfile parity. Optional dependencies may be skipped and recorded as errors.

## CLI and lifecycle execution

`runBinInSandbox` provides an explicit path through a configured `createSandbox()` instance and passes an application context into the isolated frame. `runBin` continues to require a trusted application runner. The sandbox frame runs exported module functions; it is not a full Node process, shell, CommonJS loader or OS process. The current adapter wraps the bin file as an async function body: it does not provide Node `require`, `process`, a shell, or static `import` support, so ordinary npm bin packages will not all run through it yet. Package code must explicitly target this constrained contract. Lifecycle scripts remain disabled unless an application explicitly supplies a trusted lifecycle runner.

No downloaded code is evaluated in the host context with `eval` or `Function`. The iframe still needs a separately hosted origin, correct parent-origin configuration, and response CSP/isolation headers. An iframe is not a substitute for a hardened server-side process/container when executing hostile code.

## Validation boundary

The release adds local regression tests for the new APIs and protocol contracts. It does not claim complete Node filesystem compatibility, complete npm compatibility, or hostile-code-proof sandboxing. Browser-specific security behavior must still be exercised in Chromium, Firefox and WebKit against the deployed sandbox origin.
