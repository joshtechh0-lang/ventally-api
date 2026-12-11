# Changes made directly on the live server (Dec 2026)

These files were copied from the running server so the repo matches production:
- src/controllers/paymentController.js - embedded subscription checkout (pop-up), promo-code box when no auto discount applies
- src/controllers/adsController.js - ad rewards credit minutes (voice 5, chat 11.3), once per UTC day
- src/routes/ads.js - GET/POST /ads/progress (per-user daily count) and GET /ads/status (claimed today?)

- src/controllers/chatController.js, callController.js, sessionController.js - wallet minute subtractions now floor at 0 (GREATEST(0, ...)) so balances can never go negative
- src/controllers/authController.js - listener training flag: PUT profile accepts listenerTrainingCompleted=true, GET profile returns listenerTrainingCompleted (column users.listener_training_completed_at)
- src/controllers/callController.js (again) - getPendingRequests joins session_identities per session (the user_sessions table does not exist, so the lookup always failed)
- src/routes/webhooks.js - Stripe subscription period dates fall back to subscription.items.data[0] when missing on the subscription object (newer Stripe API versions)

Database changes made by hand (not in any migration):
- subscription_plans: Light Support, Consistent Care, High Support set is_active = false (only Free with Ads and Balanced Support are active)
- discounts: the four Stripe-synced 15% coupons (CEDF15, CTSBA15, SCORE15, CTWBDC15) set is_active = false so they stop auto-applying to everyone
- user_wallets: 4 negative minute balances reset to 0 (old values saved on server in /root/neg-balances-*.json)
- wallet: ad-reward dollar credit converted to minutes at $0.69/min (one user)
- users.listener_training_completed_at added by hand and backfilled for every user_type='listener' account (1,284 rows; ID list saved on server in /root/training-backfill-*.json)
- Server env (not in git): FIREBASE_PRIVATE_KEY in /opt/elasticbeanstalk/deployment/env is now wrapped in double quotes, because systemd was stripping the backslashes from the \n markers and Firebase could not parse the key. A redeploy that rewrites that file would undo it.

Watch out:
- The $5 text top-up checkout (11.3 minutes) fails: checkout_sessions minutes column is an integer. The feature is still held.
- Do not re-run the older migrations in src/database/migrations (exact_catalog, message_trial_plans) - they re-activate plans.
- services/stripe-sync.js runs at startup and archives Stripe prices of inactive plans.
