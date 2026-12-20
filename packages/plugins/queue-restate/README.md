# Restate queue plugin

An alternative to the default Liteque queue, used when the `RESTATE_*`
variables are set (see `src/env.ts`).

## Upgrade notes

- **restate-server 1.8 or later is required** from Karakeep v0.36.0. The
  semaphore preloads only its metadata (`state: { preload: ["metadata"] }`),
  an option older servers don't support.
- **Drain the queues before upgrading from a release older than v0.36.0.**
  v0.36.0 removed the migration from the old `itemsv2` state layout, so items
  still stored in that layout are never dispatched. Let pending jobs finish
  on the old version first.
