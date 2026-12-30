# Sor by Rainy — Cloudflare Workers
Node 24. Run node test.mjs. Deploy from this directory.
Bind D1 sor-devices as DB, set database_id in wrangler.toml and run wrangler d1 migrations apply sor-devices --remote before launch.
Set ADMIN_PASSWORD (random ASCII 32+ characters, username rainy) as a Worker secret. Use HTTPS /admin. Set WIRE_API_KEY, WIRE_WEBHOOK_SECRET, WIRE_QPAY_OPERATOR as secrets. Register /api/wire for payment_intent.succeeded. No credentials in source. Compile desktop with SOR_BILLING_ORIGIN set to this worker HTTPS origin, no trailing slash. Check test transactions before publishing.
