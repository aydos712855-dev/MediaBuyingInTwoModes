const { getClient } = require("../db/clickhouse");

/**
 * Returns daily aggregated stats for a campaign.
 */
async function getCampaignStats(campaignId, { from, to } = {}) {
  const ch = getClient();
  const conditions = [`campaign_id = {campaignId:String}`];
  const params = { campaignId };

  if (from) { conditions.push("created_at >= {from:DateTime}"); params.from = from; }
  if (to)   { conditions.push("created_at <= {to:DateTime}");   params.to   = to;   }

  const result = await ch.query({
    query: `
      SELECT
        toDate(created_at)                              AS date,
        countIf(event_type = 'impression')              AS impressions,
        countIf(event_type = 'click')                   AS clicks,
        countIf(event_type = 'conversion')              AS conversions,
        round(sumIf(cost, event_type = 'impression') +
              sumIf(cost, event_type = 'click') +
              sumIf(cost, event_type = 'conversion'), 4) AS total_cost,
        round(sum(revenue), 4)                          AS total_revenue,
        round(
          countIf(event_type = 'click') * 100.0 /
          nullIf(countIf(event_type = 'impression'), 0)
        , 2)                                            AS ctr
      FROM ad_events
      WHERE ${conditions.join(" AND ")}
      GROUP BY date
      ORDER BY date
    `,
    query_params: params,
    format: "JSONEachRow",
  });

  return result.json();
}

/**
 * Top placements by clicks for a campaign.
 */
async function getTopPlacements(campaignId, limit = 10) {
  const ch = getClient();

  const result = await ch.query({
    query: `
      SELECT
        placement_id,
        countIf(event_type = 'click')       AS clicks,
        countIf(event_type = 'impression')  AS impressions,
        round(sum(cost), 4)                 AS total_cost
      FROM ad_events
      WHERE campaign_id = {campaignId:String}
      GROUP BY placement_id
      ORDER BY clicks DESC
      LIMIT {limit:UInt8}
    `,
    query_params: { campaignId, limit },
    format: "JSONEachRow",
  });

  return result.json();
}

/**
 * Geo breakdown for a campaign.
 */
async function getGeoStats(campaignId) {
  const ch = getClient();

  const result = await ch.query({
    query: `
      SELECT
        country,
        countIf(event_type = 'impression') AS impressions,
        countIf(event_type = 'click')      AS clicks,
        round(sum(cost), 4)                AS total_cost
      FROM ad_events
      WHERE campaign_id = {campaignId:String}
      GROUP BY country
      ORDER BY impressions DESC
    `,
    query_params: { campaignId },
    format: "JSONEachRow",
  });

  return result.json();
}

module.exports = { getCampaignStats, getTopPlacements, getGeoStats };
