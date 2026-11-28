const router = require("express").Router();
const Advertiser = require("../models/Advertiser");

router.get("/", async (_req, res) => {
  const data = await Advertiser.find().sort({ createdAt: -1 });
  res.json(data);
});

router.post("/", async (req, res) => {
  try {
    const doc = await Advertiser.create(req.body);
    res.status(201).json(doc);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.get("/:id", async (req, res) => {
  const doc = await Advertiser.findById(req.params.id);
  if (!doc) return res.status(404).json({ error: "Not found" });
  res.json(doc);
});

router.patch("/:id", async (req, res) => {
  try {
    const doc = await Advertiser.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!doc) return res.status(404).json({ error: "Not found" });
    res.json(doc);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.delete("/:id", async (req, res) => {
  await Advertiser.findByIdAndDelete(req.params.id);
  res.status(204).end();
});

module.exports = router;
