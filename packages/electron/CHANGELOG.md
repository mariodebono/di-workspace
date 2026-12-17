# @mariodebono/di-electron

## 4.1.0

### Minor Changes

- d881825: Add ElectronAppService.onceQuit for final quit notifications and recheck guards after a cancelled will-quit event.

### Patch Changes

- d881825: Release IPC handlers and window listeners on disposal and clean up resources after failed startup.

## 4.0.0

### Patch Changes

- @mariodebono/di@4.0.0

## 3.4.1

### Patch Changes

- e397518: Add support for Electron 45 while retaining support for Electron 42, 43, and 44. Refresh the supported i18next dependency.

## 3.4.0

### Minor Changes

- 30e7ea4: Add BeforeAppQuit and BeforeMainWindowClose guards that allow applications to cancel normal quitting, closing or hiding while work is in progress. Guards support synchronous and asynchronous boolean decisions, run before the corresponding lifecycle hooks, and coalesce repeated requests while permission is pending. Existing lifecycle hooks retain their notification semantics.

## 3.3.1

No changes in this release.

## 3.3.0

### Minor Changes

- 3643e71: Add Electron 44 support while retaining compatibility with Electron 42 and 43.

### Patch Changes

- 1fbc98a: Refresh shared build and test dependencies and the audited lockfile while retaining Node 24, TypeScript 6, and pnpm 11.
- 1fbc98a: Accept all stable Electron 42, 43, and 44 releases in the peer dependency ranges.

## 3.2.0

### Minor Changes

- 49a4ab6: Add an `appName` bootstrap option that sets Electron's internal application name before startup.
- da6bd84: Add Linux `desktopName` bootstrap options that configure Electron's desktop identity before startup.

## 3.1.0

### Minor Changes

- de1f0d5: Add Electron 43 compatibility while retaining Electron 42 support.

### Patch Changes

- de1f0d5: Allow compatible same-major DI package combinations.

## 3.0.0

### Patch Changes

- @mariodebono/di@3.0.0

## 2.0.0

### Minor Changes

- b198226: Add automatic IPC sender validation, optional application-specific validation, and native renderer file path resolution, and update Electron compatibility to 42.6.1.

### Patch Changes

- bdbf21b: Avoid operating on destroyed main windows during close hooks and clean up trusted renderer state safely after windows close.
- bdbf21b: Trust managed renderer locations before initial navigation completes so startup IPC requests are validated correctly.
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
