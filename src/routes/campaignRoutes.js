const router = require("express").Router();
const Campaign = require("../models/Campaign");

router.get("/", async (req, res) => {
  const filter = {};
  if (req.query.advertiserId) filter.advertiser = req.query.advertiserId;
  if (req.query.status) filter.status = req.query.status;
  const data = await Campaign.find(filter).populate("advertiser", "name email").sort({ createdAt: -1 });
  res.json(data);
});

router.post("/", async (req, res) => {
  try {
    const doc = await Campaign.create(req.body);
    res.status(201).json(doc);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.get("/:id", async (req, res) => {
  const doc = await Campaign.findById(req.params.id).populate("advertiser");
  if (!doc) return res.status(404).json({ error: "Not found" });
  res.json(doc);
});

router.patch("/:id", async (req, res) => {
  try {
    const doc = await Campaign.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!doc) return res.status(404).json({ error: "Not found" });
    res.json(doc);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.delete("/:id", async (req, res) => {
  await Campaign.findByIdAndDelete(req.params.id);
  res.status(204).end();
});

module.exports = router;
