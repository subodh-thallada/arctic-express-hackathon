import { ensureCatalog, ensureWebhookDelivery } from "./agency/billing";
import { ensureWatches } from "./agency/onboard";
import { rescore } from "./agency/scan";
import { startScheduler, stopScheduler } from "./agency/scheduler";
import { config } from "./config";
import { createApp } from "./http/app";
import { openStore } from "./store";

const store = await openStore();
console.log(`[boot] store: ${store.kind}${store.kind === "mongo" ? ` (${config.mongo.db})` : " (data is lost on restart)"}`);

// Billing setup is best-effort at boot: the API still serves if Creem is down, and the next boot retries.
await ensureCatalog()
  .then((c) => c.pack && console.log(`[boot] creem ${config.creem.mode}: ${c.pack.name}, ${c.autopilot?.name}`))
  .catch((e) => console.warn("[boot] creem catalog:", (e as Error).message));
await ensureWebhookDelivery()
  .then((w) => w && console.log(`[boot] creem webhooks via ${w.mode === "http" ? config.publicBaseUrl : "CLI queue (polled)"}`))
  .catch((e) => console.warn("[boot] creem webhook:", (e as Error).message));

// Scores are recomputed from stored readings at boot (no model calls), so a rule change shows at once (D-013).
for (const b of await store.brands.find({ status: "active" })) {
  await rescore(b).catch((e) => console.warn(`[boot] rescore ${b.id}:`, (e as Error).message));
}

if (config.publicBaseUrl) {
  // A server that gained a public URL moves every brand's monitors from polling to webhooks.
  for (const b of await store.brands.find({ status: "active" })) {
    await ensureWatches(b).catch((e) => console.warn(`[boot] watches ${b.id}:`, (e as Error).message));
  }
}

// Express 5 hands listen errors to this callback; ignoring one left a live process with no port (seen on Boat).
const server = createApp().listen(config.port, (err?: Error) => {
  if (err) {
    console.error(`[boot] cannot listen on :${config.port}: ${err.message}`);
    process.exit(1);
  }
  console.log(`[boot] listening on :${config.port}`);
});
startScheduler();

for (const sig of ["SIGINT", "SIGTERM"] as const) {
  process.on(sig, () => {
    stopScheduler();
    // Keep-alive and SSE sockets hold server.close() open forever (seen on Boat), so cut them and set a deadline.
    setTimeout(() => process.exit(0), 5000).unref();
    server.closeAllConnections();
    server.close(() => void store.close().finally(() => process.exit(0)));
  });
}
