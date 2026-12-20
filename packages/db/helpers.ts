import type { AnyColumn, SQL, SQLWrapper } from "drizzle-orm";
import { ilike, like, notIlike, notLike, sql } from "drizzle-orm";
import { alias as pgAlias } from "drizzle-orm/pg-core";
import { alias as sqliteAlias } from "drizzle-orm/sqlite-core";

import { dialect } from "./drizzle";

// Fork note: upstream ships these helpers with the dialect hardcoded to
// SQLite. Here they follow DATABASE_DIALECT, which is what makes them real.

export type DbDialect = "sqlite" | "pg";

const ACTIVE_DIALECT: DbDialect = dialect === "postgresql" ? "pg" : "sqlite";

export function getDbDialect(): DbDialect {
  return ACTIVE_DIALECT;
}

export { isUniqueConstraintError } from "./errors";

/**
 * Case-insensitive LIKE across SQLite (LIKE is ASCII case-insensitive) and
 * PostgreSQL (ILIKE).
 */
export function ciLike(
  column: Parameters<typeof like>[0],
  pattern: string,
): SQL {
  return ACTIVE_DIALECT === "pg"
    ? ilike(column, pattern)
    : like(column, pattern);
}

/**
 * Case-insensitive NOT LIKE across SQLite and PostgreSQL.
 */
export function ciNotLike(
  column: Parameters<typeof notLike>[0],
  pattern: string,
): SQL {
  return ACTIVE_DIALECT === "pg"
    ? notIlike(column, pattern)
    : notLike(column, pattern);
}

/**
 * Portable boolean FALSE literal valid in WHERE / COALESCE on both SQLite
 * (>= 3.23) and PostgreSQL.
 */
export function sqlFalse(): SQL {
  return sql`false`;
}

/**
 * 1-based substring search position (0 when not found): INSTR on SQLite,
 * STRPOS on PostgreSQL.
 */
export function sqlInstr(
  haystack: AnyColumn | SQLWrapper,
  needle: string | SQLWrapper,
): SQL<number> {
  return ACTIVE_DIALECT === "pg"
    ? sql<number>`STRPOS(${haystack}, ${needle})`
    : sql<number>`INSTR(${haystack}, ${needle})`;
}

/**
 * UTF-8 byte length of a text column: length(CAST(col AS BLOB)) on SQLite,
 * octet_length(col) on PostgreSQL.
 */
export function sqlByteLength(column: AnyColumn | SQLWrapper): SQL<number> {
  return ACTIVE_DIALECT === "pg"
    ? sql<number>`octet_length(${column})`
    : sql<number>`length(CAST(${column} AS BLOB))`;
}

/**
 * Dialect-neutral table aliasing wrapper so callers never import
 * `drizzle-orm/sqlite-core` or `drizzle-orm/pg-core` directly.
 */
export const aliasTable: typeof sqliteAlias =
  ACTIVE_DIALECT === "pg"
    ? (pgAlias as unknown as typeof sqliteAlias)
    : sqliteAlias;
