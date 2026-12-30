# URLPattern polyfill provenance

- **Upstream project:** [urlpattern-polyfill](https://github.com/kenchris/urlpattern-polyfill)
- **Upstream source:** [v10.1.0](https://github.com/kenchris/urlpattern-polyfill/tree/v10.1.0)
- **Upstream package:** [urlpattern-polyfill@10.1.0 on npm](https://www.npmjs.com/package/urlpattern-polyfill)
- **Upstream license:** MIT; see [LICENSE](./LICENSE).
- **Additional parser attribution:** the path-to-regexp-derived component is covered by [LICENSE.path-to-regex](./LICENSE.path-to-regex).

## Local integration and changes

The upstream TypeScript implementation is maintained in this directory as CrossJS Web polyfill source rather than as an installed npm package or a runtime dependency under `vendor/`. CrossJS builds the ESM and CommonJS artifacts from `url-pattern.ts` with `scripts/build-urlpattern-polyfill.mjs`, and its Web URL adapter imports the generated ESM artifact.

The upstream package's npm entry points and package-level build/test/publish metadata are not used. CrossJS owns the build, distribution layout, native-first fallback behavior, and global installation policy. The upstream implementation and its license notices are retained here; any future source-level modifications should be documented in this section and kept attributable to the upstream project.
