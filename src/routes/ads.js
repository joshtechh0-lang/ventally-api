const express = require("express");
const router = express.Router();
const { claimReward } = require("../controllers/adsController");
const { authenticateToken } = require("../middleware/auth");
const { redisClient } = require("../services/redis");

router.use(authenticateToken);

// POST /ads/claim-reward — credit wallet after user watches 3 ads
router.post("/claim-reward", claimReward);

// GET /ads/status - has today's reward been claimed (same guard as claimReward)
router.get("/status", async (req, res) => {
  try {
    const { pool } = require("../database/connection");
    const r = await pool.query("SELECT id FROM wallet_transactions WHERE user_id = $1 AND transaction_type = 'ad_reward' AND created_at >= date_trunc('day', NOW() AT TIME ZONE 'UTC') LIMIT 1", [req.user.id]);
    res.json({ claimedToday: r.rows.length > 0 });
  } catch (e) { res.json({ claimedToday: false, unavailable: true }); }
});

// Ad progress per user per UTC day, so every device sees the same count
const AD_COUNT = 3;
const progKey = (id) => "ads:progress:" + id + ":" + new Date().toISOString().slice(0, 10);
router.get("/progress", async (req, res) => {
  try { const n = parseInt(await redisClient.get(progKey(req.user.id)), 10) || 0; res.json({ watched: Math.min(n, AD_COUNT), total: AD_COUNT }); }
  catch (e) { res.json({ watched: 0, total: AD_COUNT, unavailable: true }); }
});
router.post("/progress", async (req, res) => {
  try { const k = progKey(req.user.id); const n = await redisClient.incr(k); await redisClient.expire(k, 172800); res.json({ watched: Math.min(n, AD_COUNT), total: AD_COUNT }); }
  catch (e) { res.status(503).json({ error: "Progress unavailable" }); }
});

module.exports = router;
