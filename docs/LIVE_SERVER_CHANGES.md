# Changes made directly on the live server (Dec 2026)

These files were copied from the running server so the repo matches production:
- src/controllers/paymentController.js - embedded subscription checkout (pop-up), promo-code box when no auto discount applies
- src/controllers/adsController.js - ad rewards credit minutes (voice 5, chat 11.3), once per UTC day
- src/routes/ads.js - GET/POST /ads/progress (per-user daily count) and GET /ads/status (claimed today?)

- src/controllers/chatController.js, callController.js, sessionController.js - wallet minute subtractions now floor at 0 (GREATEST(0, ...)) so balances can never go negative

Database changes made by hand (not in any migration):
- subscription_plans: Light Support, Consistent Care, High Support set is_active = false (only Free with Ads and Balanced Support are active)
- discounts: the four Stripe-synced 15% coupons (CEDF15, CTSBA15, SCORE15, CTWBDC15) set is_active = false so they stop auto-applying to everyone
- user_wallets: 4 negative minute balances reset to 0 (old values saved on server in /root/neg-balances-*.json)
- wallet: ad-reward dollar credit converted to minutes at $0.69/min (one user)

Watch out:
- Do not re-run the older migrations in src/database/migrations (exact_catalog, message_trial_plans) - they re-activate plans.
- services/stripe-sync.js runs at startup and archives Stripe prices of inactive plans.
