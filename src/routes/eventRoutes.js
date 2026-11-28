const router = require("express").Router();
const { recordEvent } = require("../services/eventService");

// POST /api/events
// Body: { eventType, campaignId, placementId, advertiserId, cost, revenue, userId, country, device }
router.post("/", async (req, res) => {
  try {
    const { eventType, campaignId, placementId, advertiserId } = req.body;
    if (!eventType || !campaignId || !placementId || !advertiserId) {
      return res.status(400).json({ error: "eventType, campaignId, placementId, advertiserId are required" });
    }
    await recordEvent(req.body);
    res.status(202).json({ accepted: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
