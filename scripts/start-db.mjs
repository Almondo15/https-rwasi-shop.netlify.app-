// Boots an embedded PostgreSQL server for local development.
// The same DATABASE_URL format works with a real PostgreSQL or Supabase in production.
import EmbeddedPostgres from "embedded-postgres";
import fs from "node:fs";
import path from "node:path";
import net from "node:net";

const PORT = Number(process.env.DB_PORT || 5433);
const USER = "postgres";
const PASSWORD = "password";
const DATABASE = "rwasi_shop";
const DATA_DIR = path.join(process.cwd(), "data", "pg");

function waitOnPort(host, port, timeoutMs = 30000) {
  const started = Date.now();
  return new Promise((resolve, reject) => {
    const attempt = () => {
      const socket = net.connect({ host, port });
      socket.once("connect", () => {
        socket.destroy();
        resolve();
      });
      socket.once("error", () => {
        socket.destroy();
        if (Date.now() - started > timeoutMs) {
          reject(new Error(`Timed out waiting for PostgreSQL on port ${port}`));
        } else {
          setTimeout(attempt, 400);
        }
      });
    };
    attempt();
  });
}

async function main() {
  // If something is already listening on the port, assume the DB is up.
  const alreadyUp = await waitOnPort("127.0.0.1", PORT, 500).then(() => true).catch(() => false);
  if (alreadyUp) {
    console.log(`PostgreSQL already running on port ${PORT}`);
    return;
  }

  const client = new EmbeddedPostgres({
    databaseDir: DATA_DIR,
    user: USER,
    password: PASSWORD,
    port: PORT,
    persistent: true,
  });

  const initialized = fs.existsSync(path.join(DATA_DIR, "PG_VERSION"));
  if (!initialized) {
    console.log(`Initializing embedded PostgreSQL in ${DATA_DIR} ...`);
    await client.initialise();
  }

  console.log(`Starting PostgreSQL on port ${PORT} ...`);
  await client.start();

  try {
    await client.createDatabase(DATABASE);
    console.log(`Created database "${DATABASE}"`);
  } catch (err) {
    // Database already exists — that's fine.
    console.log(`Database "${DATABASE}" already exists (${err.message})`);
  }

  await waitOnPort("127.0.0.1", PORT);
  console.log(`✅ PostgreSQL ready at postgres://${USER}:***@localhost:${PORT}/${DATABASE}`);

  // Keep the process alive; stop when the platform sends SIGTERM/SIGINT.
  const shutdown = async () => {
    try {
      await client.stop();
    } catch {
      /* ignore */
    }
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((err) => {
  console.error("Failed to start PostgreSQL:", err);
  process.exit(1);
});
