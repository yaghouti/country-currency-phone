# Country Currency Phone

## 1.0.0
- **Breaking:** `addToDB` now removes the replaced record from every lookup. Before, the old record could still be found by its country names, currency and phone codes.
- TypeScript declarations are included in the package.
- `getByCurrencyName`, `getByCurrencyAlpha3` and `getByCurrencySymbol` are declared to return an array, never `undefined`. As before, an unknown value gives an empty array.
- The package is smaller: tests, tool configuration and the lockfile are no longer included.

## 0.1.10
- Dependencies fixed.
- Old db files removed.
- Compile script fixed to copy the db to build folder.
- Module gts removed.
- Db path fixed.
- Dir structure changed.

## 0.1.0
- Get by country name added.
- Get by country alpha2 and alpha3 added.
- Get by currency name added.
- Get by currency alpha3 added.
- Get by currency symbol added.
- Get all records added.
- Add custom records to db added.
