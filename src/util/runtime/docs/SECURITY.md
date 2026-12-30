# Runtime security model

1. Do not execute untrusted code in the application origin or main thread.
2. Host `sandbox/` on a dedicated HTTPS origin with restrictive CSP response headers, no ambient credentials, no privileged application cookies, and only the minimum APIs required.
3. Configure the exact parent origin in the sandbox page and in the `frame-ancestors` response directive. `frame-ancestors` is not effective when supplied through a CSP meta element.
4. Validate both `event.source` and exact `event.origin`; never use wildcard target origins for runtime messages.
5. Treat worker messages, VirtualFS snapshots, npm metadata, tarball paths and package contents as untrusted input.
6. PackageInstaller verifies registry `dist.integrity` before extraction, but does not verify registry signatures/provenance. HTTPS and SRI do not prove package authorship or safety.
7. Dependency installation is bounded by `maxPackages` and `maxTarballBytes`; applications must also enforce aggregate disk, CPU, memory, wall-clock and output quotas.
8. Lifecycle scripts are skipped unless the application explicitly opts in and supplies a trusted `lifecycleRunner`. That callback must run scripts in a separately audited isolation boundary; never wire it to `eval`, `Function`, or same-origin page execution.
9. CLI `runBin` also requires an explicit trusted runner. CrossJS does not execute downloaded CLI code itself.
10. VirtualFS is a partial in-memory Node filesystem compatibility layer. Do not treat it as an OS security boundary or persistent filesystem.
