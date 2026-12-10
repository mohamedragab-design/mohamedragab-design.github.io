# nf-feed — Cloudflare Worker

Public read API for the numbers-finder job feed.

- Upstream: Supabase Postgres (project ggfszanqfmipjusvmyta), RPC `public.nf_feed()`.
- Cached at the edge for 15 minutes; `/health` returns a small JSON liveness answer.
- The key in `index.js` is the Supabase publishable key: public by design, read-only
  through row-level security.
- Nothing here writes to the database. The hourly sync runs inside Postgres
  (`pg_cron` job `nf_tick`), which pulls the harvest JSON and upserts it. No row is
  ever deleted; stale rows are flagged `old = true`.
