/* Local Postgres for development, no install needed: npm run db:local
   Data is kept in .data/ (ignored by git). Stop with Ctrl+C. */
import { mkdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

const port = Number(process.env.DB_PORT ?? 5433);
const dataDir = process.env.DB_DIR ?? ".data/postgres";
mkdirSync(dataDir, { recursive: true });

const db = await PGlite.create(dataDir);
const server = new PGLiteSocketServer({ db, port, host: "127.0.0.1", maxConnections: 20 });
await server.start();
console.log(`Postgres local prêt : postgres://postgres@127.0.0.1:${port}/postgres`);

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, async () => {
    await server.stop();
    await db.close();
    process.exit(0);
  });
}
