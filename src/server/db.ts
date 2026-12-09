/** Site-specific D1 tables alongside rungent's own `rungent_*` tables. */
import { migrate, type SqlDriver } from "rungent/sql";

const migrations = [
  {
    id: "001_moltori_site",
    sqlite: `
CREATE TABLE site_usage (key TEXT PRIMARY KEY, count INTEGER NOT NULL, until INTEGER NOT NULL);
CREATE TABLE site_jti (jti TEXT PRIMARY KEY, until INTEGER NOT NULL);
CREATE TABLE site_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
`,
    postgres: "SELECT 1",
  },
];

let migrated = false;

export async function migrateSite(driver: SqlDriver): Promise<void> {
  if (migrated) return;
  await migrate(driver, "site", migrations);
  migrated = true;
}
