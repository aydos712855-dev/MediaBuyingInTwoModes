const { createClient } = require("@clickhouse/client");

let client;

function getClient() {
  if (!client) throw new Error("ClickHouse not initialised");
  return client;
}

async function initClickhouse() {
  const db = process.env.CLICKHOUSE_DB || "mediabuy";
  const base = {
    url: process.env.CLICKHOUSE_HOST || "http://localhost:8123",
    username: process.env.CLICKHOUSE_USER || "default",
    password: process.env.CLICKHOUSE_PASSWORD || "",
  };

  // Connect to default DB first to create our database
  const bootstrap = createClient({ ...base, database: "default" });
  await bootstrap.exec({ query: `CREATE DATABASE IF NOT EXISTS ${db}` });
  await bootstrap.close();

  client = createClient({ ...base, database: db });

  await client.exec({
    query: `
      CREATE TABLE IF NOT EXISTS ad_events (
        event_id      UUID          DEFAULT generateUUIDv4(),
        event_type    Enum8('impression'=1, 'click'=2, 'conversion'=3),
        campaign_id   String,
        placement_id  String,
        advertiser_id String,
        cost          Float64,
        revenue       Float64,
        user_id       String,
        country       LowCardinality(String),
        device        LowCardinality(String),
        created_at    DateTime      DEFAULT now()
      )
      ENGINE = MergeTree()
      PARTITION BY toYYYYMM(created_at)
      ORDER BY (campaign_id, created_at)
    `,
  });

  console.log("ClickHouse initialised");
}

module.exports = { getClient, initClickhouse };
