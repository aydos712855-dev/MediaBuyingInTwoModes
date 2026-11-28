const { getClient } = require("../db/clickhouse");
const Campaign = require("../models/Campaign");

/**
 * Record a single ad event into ClickHouse and update campaign spend.
 */
async function recordEvent({ eventType, campaignId, placementId, advertiserId, cost = 0, revenue = 0, userId = "", country = "", device = "" }) {
  const ch = getClient();

  await ch.insert({
    table: "ad_events",
    values: [{ event_type: eventType, campaign_id: campaignId, placement_id: placementId, advertiser_id: advertiserId, cost, revenue, user_id: userId, country, device }],
    format: "JSONEachRow",
  });

  if (cost > 0) {
    await Campaign.findByIdAndUpdate(campaignId, { $inc: { spent: cost } });
  }
}

module.exports = { recordEvent };
