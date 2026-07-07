import { defineConfig } from "prisma/config";

// SQLite database file lives inside the prisma/ folder. This is a local file
// path, not a secret, so it is safe to keep here. Runtime code reads the same
// path via lib/db.ts.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: "file:./prisma/dev.db",
  },
});
