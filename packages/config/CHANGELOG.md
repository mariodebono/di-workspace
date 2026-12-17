# @mariodebono/di-config

## 4.1.0

No changes in this release.

## 4.0.0

### Patch Changes

- @mariodebono/di@4.0.0

## 3.4.1

No changes in this release.

## 3.4.0

No changes in this release.

## 3.3.1

### Patch Changes

- 507a552: Fix configuration validation with Zod 4.6 schemas by preferring `safeParse()` and `parse()` over Joi-style `validate()`. Valid configuration retains parsed values, defaults and transforms, while invalid configuration throws instead of returning undefined. Custom validation callbacks and Joi-style validation remain supported.

## 3.3.0

### Patch Changes

- 1fbc98a: Refresh shared build and test dependencies and the audited lockfile while retaining Node 24, TypeScript 6, and pnpm 11.

## 3.2.0

## 3.1.0

### Patch Changes

- de1f0d5: Allow compatible same-major DI package combinations.

## 3.0.0

### Patch Changes

- @mariodebono/di@3.0.0

## 2.0.0

### Patch Changes

- bdbf21b: Refresh workspace development tooling and make the i18n loader unit tests platform-independent.
- Updated dependencies [bdbf21b]
  - @mariodebono/di@2.0.0

## 1.0.2

### Patch Changes

- fix(electron): update dependency versions in pnpm-workspace.yaml
- Updated dependencies
  - @mariodebono/di@1.0.2

## 1.0.1

### Patch Changes

- 8dca4c7: Update the dependency catalog for current Electron, tsdown, Vitest, Biome, i18next, electron-log, and publint releases while keeping Node types on version 24.

  Published peer ranges continue to allow the previously supported Electron 41, i18next 26, and electron-log 5 ranges to avoid forcing consumers onto the new test/runtime versions.

- Updated dependencies [8dca4c7]
  - @mariodebono/di@1.0.1

## 1.0.0

### Major Changes

- Initial Release

### Patch Changes

- Updated dependencies
  - @mariodebono/di@1.0.0
