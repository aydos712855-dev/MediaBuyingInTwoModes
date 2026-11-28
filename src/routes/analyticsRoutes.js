const router = require("express").Router();
const { getCampaignStats, getTopPlacements, getGeoStats } = require("../services/analyticsService");

// GET /api/analytics/campaigns/:id/stats?from=2024-01-01&to=2024-12-31
router.get("/campaigns/:id/stats", async (req, res) => {
  try {
    const data = await getCampaignStats(req.params.id, { from: req.query.from, to: req.query.to });
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/analytics/campaigns/:id/placements?limit=10
router.get("/campaigns/:id/placements", async (req, res) => {
  try {
    const data = await getTopPlacements(req.params.id, Number(req.query.limit) || 10);
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/analytics/campaigns/:id/geo
router.get("/campaigns/:id/geo", async (req, res) => {
  try {
    const data = await getGeoStats(req.params.id);
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
