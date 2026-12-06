Supabase edge functions for project ggfszanqfmipjusvmyta (verify_jwt false).
- buyer-search.ts: domain tool engine. Reads SEARCHAPI_KEY from the environment.
- keyword-search.ts: numbers app live search. Reads SEARCHAPI_KEY; cache table public.kw_cache(key text primary key, result jsonb, created_at timestamptz) with grant select, insert, update to service_role.
Deploy: Management API POST /v1/projects/<ref>/functions/deploy?slug=<name> with metadata {"entrypoint_path":"index.ts","name":"<name>","verify_jwt":false} and the file as index.ts. Token is in the vault ("Supabase access token cli-deploy-zain").
