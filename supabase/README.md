# Supabase runtime assets

## Persistent media

The `beautyflow-media` bucket is intentionally **public-read** because profile avatars, professional covers and portfolio/catalog images are public product content. No anonymous or authenticated Storage object-write policies are created. Mutations go through the `beautyflow-media` Edge Function.

The Edge Function:
- reads the project secret key from the Supabase-provided `SUPABASE_SECRET_KEYS.default` runtime variable;
- accepts only JPEG, PNG and WebP up to 3 MiB;
- requires a short-lived ECDSA P-256 signature from the backend;
- binds each signature to timestamp, HTTP method, owner UUID, object path, MIME type and body SHA-256;
- permits object paths only under the authenticated owner's UUID folder;
- supports upload and owner-scoped deletion.

### Render backend environment

Set these server-only variables on the backend service:

- `SUPABASE_URL=https://kloaxhqtiykoilaievfo.supabase.co`
- `SUPABASE_STORAGE_FUNCTION_URL=https://kloaxhqtiykoilaievfo.supabase.co/functions/v1/beautyflow-media`
- `SUPABASE_STORAGE_BUCKET=beautyflow-media`
- `SUPABASE_STORAGE_SIGNING_KEY=<private P-256 JWK>`

The private JWK must never be committed, returned to the browser, or written to logs. The public JWK is embedded in the Edge Function source and is safe to publish. VAPID public/private keys are separate and configured as backend environment variables.

### Deploy

The deployed function uses custom ECDSA authentication, therefore `verify_jwt=false` is intentional and is pinned in `supabase/config.toml`. Deploy with:

```bash
supabase functions deploy beautyflow-media --project-ref kloaxhqtiykoilaievfo
```

A future signing-key rotation must be coordinated: generate a new P-256 key pair, replace the public JWK in `supabase/functions/beautyflow-media/index.ts`, update `SUPABASE_STORAGE_SIGNING_KEY` in Render with the matching private JWK, deploy the Edge Function, then redeploy the backend. Do not rotate only one side.
