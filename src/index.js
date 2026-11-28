require("dotenv").config();
const express = require("express");
const { connectMongo } = require("./db/mongo");
const { initClickhouse } = require("./db/clickhouse");

const path = require("path");
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use("/api/advertisers", require("./routes/advertiserRoutes"));
app.use("/api/campaigns", require("./routes/campaignRoutes"));
app.use("/api/placements", require("./routes/placementRoutes"));
app.use("/api/events", require("./routes/eventRoutes"));
app.use("/api/analytics", require("./routes/analyticsRoutes"));

app.get("/health", (_req, res) => res.json({ status: "ok" }));

async function start() {
  await connectMongo();
  await initClickhouse();
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`mediabuy-service listening on :${port}`));
}

start().catch((err) => {
  console.error("Startup failed:", err);
  process.exit(1);
});
