import { ensureCatalog, ensureWebhookDelivery } from "./agency/billing";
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

const server = createApp().listen(config.port, () => console.log(`[boot] listening on :${config.port}`));
startScheduler();

for (const sig of ["SIGINT", "SIGTERM"] as const) {
  process.on(sig, () => {
    stopScheduler();
    server.close(() => void store.close().finally(() => process.exit(0)));
  });
}
