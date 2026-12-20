/// <reference types="vitest" />

import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Builds the migrated PostgreSQL template when DATABASE_DIALECT=postgresql;
    // a no-op on SQLite.
    globalSetup: ["../../packages/db/testGlobalSetup.ts"],
  },
});
