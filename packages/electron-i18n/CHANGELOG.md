# @mariodebono/di-electron-i18n

## 4.1.0

No changes in this release.

## 4.0.0

### Major Changes

- 2363d8e: Require i18next `^27.2.11`.

### Patch Changes

- @mariodebono/di@4.0.0
  - @mariodebono/di-electron@4.0.0

## 3.4.1

### Patch Changes

- e397518: Add support for Electron 45 while retaining support for Electron 42, 43, and 44. Refresh the supported i18next dependency.

## 3.4.0

No changes in this release.

## 3.3.1

No changes in this release.

## 3.3.0

### Minor Changes

- 3643e71: Add Electron 44 support while retaining compatibility with Electron 42 and 43.

### Patch Changes

- 1fbc98a: Refresh shared build and test dependencies and the audited lockfile while retaining Node 24, TypeScript 6, and pnpm 11.
- 1fbc98a: Accept all stable Electron 42, 43, and 44 releases in the peer dependency ranges.

## 3.2.0

## 3.1.0

### Minor Changes

- de1f0d5: Add Electron 43 compatibility while retaining Electron 42 support.

### Patch Changes

- de1f0d5: Allow compatible same-major DI package combinations.
- de1f0d5: Refresh the supported i18next dependency range.

## 3.0.0

### Major Changes

- 01ca19c: Preserve configured locale directory and namespace names throughout resource loading, main-process translation, and renderer bridge state. Resource path names are now case-sensitive and must match their configuration and application usage exactly.

### Patch Changes

- @mariodebono/di@3.0.0
- @mariodebono/di-electron@3.0.0

## 2.0.0

### Patch Changes

- bdbf21b: Refresh workspace development tooling and make the i18n loader unit tests platform-independent.
- Updated dependencies [b198226]
- Updated dependencies [bdbf21b]
- Updated dependencies [bdbf21b]
- Updated dependencies [bdbf21b]
  - @mariodebono/di-electron@2.0.0
  - @mariodebono/di@2.0.0

## 1.0.2

### Patch Changes

- fix(electron): update dependency versions in pnpm-workspace.yaml
- Updated dependencies
  - @mariodebono/di@1.0.2
  - @mariodebono/di-electron@1.0.2

## 1.0.1

### Patch Changes

- 8dca4c7: Update the dependency catalog for current Electron, tsdown, Vitest, Biome, i18next, electron-log, and publint releases while keeping Node types on version 24.

  Published peer ranges continue to allow the previously supported Electron 41, i18next 26, and electron-log 5 ranges to avoid forcing consumers onto the new test/runtime versions.

- Updated dependencies [8dca4c7]
  - @mariodebono/di@1.0.1
  - @mariodebono/di-electron@1.0.1

## 1.0.0

### Major Changes

- Initial Release

### Patch Changes

- Updated dependencies
  - @mariodebono/di@1.0.0
  - @mariodebono/di-electron@1.0.0
