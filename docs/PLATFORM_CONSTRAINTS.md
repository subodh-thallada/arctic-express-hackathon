# Platform constraints

Verified vendor facts. Check here before assuming a vendor can do something.

Every entry is tagged VERIFIED (a source was read and is linked) or ASSERTED
(not yet checked). Do not promote an ASSERTED line to VERIFIED without adding
the source. If a fact is missing, say it is missing rather than filling it.

Re-read the linked source before treating a VERIFIED line as current.

## Vercel

- VERIFIED (our deployment dpl_6gbL79f8gMGv6GoPJCqzQpf7BcEi, 2026-12-03): a function under `api/` built by Vercel's
  Node builder from a `"type": "module"` package with extensionless relative imports fails at runtime with
  `ERR_MODULE_NOT_FOUND` (`/var/task/backend/src/http/app`). The builder transpiles file by file and does not bundle.
- VERIFIED (deployments of kairos-agency-api, 2026-12-03): a Build Output API function with
  `supportsResponseStreaming: true` streams Server-Sent Events: the first chunk arrived 0.6 s after the request, both
  direct and through the frontend's rewrite.
- ASSERTED: on the Hobby plan a cron job may run at most once a day, and a function on fluid compute at most 300 s.
  D-018 is built to both; the source to link is https://vercel.com/docs/cron-jobs/usage-and-pricing and
  https://vercel.com/docs/functions/configuring-functions/duration.
