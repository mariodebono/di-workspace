# @mariodebono/di

## 4.1.0

### Minor Changes

- d881825: Add ModuleRef.resolveAllByTag to resolve tagged providers in parallel and return instances in registration order.

### Patch Changes

- d881825: Clean up initialised singletons when application startup fails and preserve the original error.
- d881825: Report circular dependencies during asynchronous provider discovery instead of leaving startup pending.
- d881825: Run asynchronous cleanup hooks once in reverse order and report failures after all hooks finish.

## 4.0.0

No changes in this release.

## 3.4.1

No changes in this release.

## 3.4.0

No changes in this release.

## 3.3.1

No changes in this release.

## 3.3.0

### Patch Changes

- 1fbc98a: Refresh shared build and test dependencies and the audited lockfile while retaining Node 24, TypeScript 6, and pnpm 11.

## 3.2.0

## 3.1.0

## 3.0.0

## 2.0.0

### Patch Changes

- bdbf21b: Refresh workspace development tooling and make the i18n loader unit tests platform-independent.

## 1.0.2

### Patch Changes

- fix(electron): update dependency versions in pnpm-workspace.yaml

## 1.0.1

### Patch Changes

- 8dca4c7: Update the dependency catalog for current Electron, tsdown, Vitest, Biome, i18next, electron-log, and publint releases while keeping Node types on version 24.

  Published peer ranges continue to allow the previously supported Electron 41, i18next 26, and electron-log 5 ranges to avoid forcing consumers onto the new test/runtime versions.

## 1.0.0

### Major Changes

- Initial Release
